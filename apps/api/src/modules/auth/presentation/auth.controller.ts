import {
  All,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  changePasswordSchema,
  loginWithPasswordSchema,
  waOtpRequestSchema,
  waOtpVerifySchema,
  type AuthMeResponse,
  type ChangePasswordInput,
  type LoginWithPasswordInput,
  type WaOtpRequestInput,
  type WaOtpRequestResponse,
  type WaOtpVerifyInput,
} from '@sakura/shared';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Public } from '../../../common/auth/public.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  appendSetCookieHeaders,
  buildClearSessionCookieHeaders,
  buildSessionCookieHeader,
} from '../application/auth-cookie.util';
import { AuthService } from '../application/auth.service';
import { BetterAuthService } from '../application/better-auth.service';
import { WaOtpService } from '../application/wa-otp.service';

function extractReqMeta(req: FastifyRequest) {
  const ua = req.headers['user-agent'];
  return {
    ipAddress: req.ip ?? null,
    userAgent: Array.isArray(ua) ? (ua[0] ?? null) : (ua ?? null),
    requestId: typeof req.id === 'string' ? req.id : null,
  };
}

@ApiTags('Auth')
@Controller()
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(WaOtpService) private readonly waOtpService: WaOtpService,
    @Inject(BetterAuthService) private readonly betterAuthService: BetterAuthService,
  ) {}

  @Get('api/v1/auth/me')
  @ApiOperation({ summary: 'Profil sesi aktif (real user, effective user & status impersonation)' })
  async me(@Actor() actor: ActorContext): Promise<AuthMeResponse> {
    return this.authService.getMe(actor);
  }

  @Public()
  @Post('api/v1/auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login staf dengan email & kata sandi' })
  async login(
    @Body(new ZodValidationPipe(loginWithPasswordSchema)) body: LoginWithPasswordInput,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AuthMeResponse> {
    const { token, authMe } = await this.authService.loginWithPassword(body, extractReqMeta(req));
    appendSetCookieHeaders(reply, buildSessionCookieHeader(token));
    return authMe;
  }

  @Post('api/v1/auth/logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Keluar dari sesi aktif & akhiri impersonation bila ada' })
  async logout(
    @Actor() actor: ActorContext,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<void> {
    await this.authService.logout(actor, extractReqMeta(req));
    appendSetCookieHeaders(reply, buildClearSessionCookieHeaders());
  }

  @Post('api/v1/auth/password/change')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ganti kata sandi akun sendiri (diblokir saat Mode Login Sebagai)' })
  async changePassword(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(changePasswordSchema)) body: ChangePasswordInput,
    @Req() req: FastifyRequest,
  ): Promise<{ ok: true }> {
    await this.authService.changePassword(actor, body, extractReqMeta(req));
    return { ok: true };
  }

  @Public()
  @Post('api/v1/auth/wa-otp/request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kirim kode OTP login WhatsApp untuk Orang Tua terdaftar' })
  async requestWaOtp(
    @Body(new ZodValidationPipe(waOtpRequestSchema)) body: WaOtpRequestInput,
    @Req() req: FastifyRequest,
  ): Promise<WaOtpRequestResponse> {
    return this.waOtpService.requestOtp(body, extractReqMeta(req));
  }

  @Public()
  @Post('api/v1/auth/wa-otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verifikasi kode OTP WhatsApp & buat sesi login Orang Tua' })
  async verifyWaOtp(
    @Body(new ZodValidationPipe(waOtpVerifySchema)) body: WaOtpVerifyInput,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AuthMeResponse> {
    const { token, authMe } = await this.waOtpService.verifyOtp(body, extractReqMeta(req));
    appendSetCookieHeaders(reply, buildSessionCookieHeader(token));
    return authMe;
  }

  @Public()
  @All('api/auth/*')
  @ApiOperation({ summary: 'Bridge Better Auth untuk Google OAuth2 & callback' })
  async handleBetterAuth(@Req() req: FastifyRequest, @Res() reply: FastifyReply): Promise<void> {
    const baseURL = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:4000';
    const url = new URL(req.url, baseURL);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const item of value) headers.append(key, item);
      } else {
        headers.set(key, String(value));
      }
    }

    const method = req.method.toUpperCase();
    const hasBody = method !== 'GET' && method !== 'HEAD';
    const body = hasBody && req.body !== undefined ? JSON.stringify(req.body) : undefined;

    const webRequest = new Request(url.toString(), {
      method,
      headers,
      body,
    });

    const webResponse = await this.betterAuthService.auth.handler(webRequest);

    reply.status(webResponse.status);

    const setCookies =
      typeof webResponse.headers.getSetCookie === 'function'
        ? webResponse.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      appendSetCookieHeaders(reply, setCookies);
    }

    webResponse.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') return;
      reply.header(key, value);
    });

    const responseText = await webResponse.text();
    reply.send(responseText);
  }
}
