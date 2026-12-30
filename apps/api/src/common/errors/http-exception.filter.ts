import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { DomainError } from './domain.error';

interface PgErrorLike {
  code?: string;
  constraint?: string;
  detail?: string;
  cause?: PgErrorLike;
}

function extractPgError(exception: unknown): PgErrorLike | null {
  if (!exception || typeof exception !== 'object') return null;
  const err = exception as PgErrorLike;
  if (typeof err.code === 'string' && /^[0-9A-Z]{5}$/.test(err.code)) {
    return err;
  }
  if (err.cause && typeof err.cause === 'object') {
    return extractPgError(err.cause);
  }
  return null;
}

function mapPgError(pgErr: PgErrorLike): { status: number; code: string; message: string } | null {
  switch (pgErr.code) {
    case '23505':
      return {
        status: HttpStatus.CONFLICT,
        code: 'UNIQUE_VIOLATION',
        message: 'Data dengan nilai unik tersebut sudah terdaftar.',
      };
    case '23503':
      return {
        status: HttpStatus.CONFLICT,
        code: 'FOREIGN_KEY_VIOLATION',
        message: 'Data tidak dapat diproses karena keterkaitan referensi dengan data lain.',
      };
    case '23514':
      return {
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        code: 'CHECK_VIOLATION',
        message: 'Data tidak memenuhi aturan integritas basis data.',
      };
    case '42501':
      return {
        status: HttpStatus.FORBIDDEN,
        code: 'RLS_ACCESS_DENIED',
        message: 'Akses ditolak oleh kebijakan isolasi cabang.',
      };
    case '22P02':
      return {
        status: HttpStatus.BAD_REQUEST,
        code: 'INVALID_IDENTIFIER',
        message: 'Format identifier tidak valid.',
      };
    default:
      return null;
  }
}

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();
    const requestId = typeof request.id === 'string' ? request.id : 'unknown';

    if (exception instanceof DomainError) {
      response.status(exception.statusCode).send({
        code: exception.code,
        message: exception.message,
        ...(exception.details !== undefined ? { details: exception.details } : {}),
        requestId,
      });
      return;
    }

    if (exception instanceof ZodError) {
      response.status(HttpStatus.BAD_REQUEST).send({
        code: 'VALIDATION_ERROR',
        message: 'Input tidak valid.',
        details: exception.flatten().fieldErrors,
        requestId,
      });
      return;
    }

    const pgErr = extractPgError(exception);
    if (pgErr) {
      const mapped = mapPgError(pgErr);
      if (mapped) {
        response.status(mapped.status).send({
          code: mapped.code,
          message: mapped.message,
          requestId,
        });
        return;
      }
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : typeof body === 'object' && body !== null && 'message' in body
            ? Array.isArray((body as { message?: unknown }).message)
              ? ((body as { message: string[] }).message.join(', '))
              : String((body as { message?: unknown }).message)
            : exception.message;

      response.status(status).send({
        code: status === HttpStatus.NOT_FOUND ? 'NOT_FOUND' : 'HTTP_ERROR',
        message,
        requestId,
      });
      return;
    }

    request.log?.error?.({ err: exception }, 'Unhandled exception');
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Terjadi kesalahan pada server.',
      requestId,
    });
  }
}
