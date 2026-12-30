import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  MAX_STORAGE_UPLOAD_BYTES,
  STORAGE_CATEGORIES,
  presignedUrlQuerySchema,
  uuidParamSchema,
  type PresignedUrlQuery,
  type PresignedUrlResponse,
  type StorageCategory,
  type UploadStorageResponse,
} from '@sakura/shared';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { StorageService } from '../application/storage.service';
import { InvalidStorageFileError, StorageFileTooLargeError } from '../domain/storage.policies';

const uploadFieldsSchema = z.object({
  category: z.enum(STORAGE_CATEGORIES),
  branchId: z.string().uuid('ID cabang tidak valid.').optional().nullable(),
});

@ApiTags('Storage')
@Controller('api/v1/storage')
export class StorageController {
  constructor(@Inject(StorageService) private readonly storageService: StorageService) {}

  @Post('upload')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Unggah gambar atau dokumen ke S3 Object Storage (IDrive e2)' })
  async upload(
    @Actor() actor: ActorContext,
    @Req() req: FastifyRequest,
  ): Promise<UploadStorageResponse> {
    if (!req.isMultipart()) {
      throw new InvalidStorageFileError('Permintaan unggah harus menggunakan format multipart/form-data.');
    }

    let rawCategory: string | undefined;
    let rawBranchId: string | undefined;
    let fileBuffer: Buffer | null = null;
    let originalFilename = 'file';
    let claimedMimeType: string | null = null;

    const parts = req.parts();
    for await (const part of parts) {
      if (part.type === 'file') {
        if (part.fieldname !== 'file') {
          part.file.resume();
          continue;
        }
        originalFilename = part.filename || 'file';
        claimedMimeType = part.mimetype || null;

        const chunks: Buffer[] = [];
        let totalBytes = 0;
        for await (const chunk of part.file) {
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          totalBytes += buf.byteLength;
          if (totalBytes > MAX_STORAGE_UPLOAD_BYTES) {
            throw new StorageFileTooLargeError(
              `Ukuran berkas melebihi batas maksimal ${Math.round(MAX_STORAGE_UPLOAD_BYTES / (1024 * 1024))} MB.`,
            );
          }
          chunks.push(buf);
        }
        if (part.file.truncated) {
          throw new StorageFileTooLargeError(
            `Ukuran berkas melebihi batas maksimal ${Math.round(MAX_STORAGE_UPLOAD_BYTES / (1024 * 1024))} MB.`,
          );
        }
        fileBuffer = Buffer.concat(chunks);
      } else {
        const value = typeof part.value === 'string' ? part.value.trim() : '';
        if (part.fieldname === 'category' && value.length > 0) {
          rawCategory = value;
        } else if (part.fieldname === 'branchId' && value.length > 0) {
          rawBranchId = value;
        }
      }
    }

    if (!fileBuffer) {
      throw new InvalidStorageFileError('Field berkas "file" wajib disertakan.');
    }

    const parsedFields = uploadFieldsSchema.safeParse({
      category: rawCategory,
      branchId: rawBranchId ?? null,
    });
    if (!parsedFields.success) {
      throw new InvalidStorageFileError(
        parsedFields.error.issues[0]?.message ?? 'Metadata unggah tidak valid.',
      );
    }

    return this.storageService.uploadBuffer(actor, {
      category: parsedFields.data.category as StorageCategory,
      branchId: parsedFields.data.branchId ?? null,
      originalFilename,
      claimedMimeType,
      buffer: fileBuffer,
    });
  }

  @Get('objects/:id/url')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT')
  @ApiOperation({ summary: 'Buat presigned GET URL sementara untuk mengunduh/menampilkan berkas' })
  async getSignedUrl(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Query(new ZodValidationPipe(presignedUrlQuerySchema)) query: PresignedUrlQuery,
  ): Promise<PresignedUrlResponse> {
    return this.storageService.getSignedUrl(actor, params.id, { download: query.download });
  }

  @Delete('objects/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Hapus berkas dari S3 Object Storage dan tandai terhapus' })
  async deleteObject(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<void> {
    await this.storageService.deleteObject(actor, params.id);
  }
}
