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
  googleLinkIdTokenSchema,
  waMagicVerifySchema,
  waOtpRequestSchema,
  waOtpVerifySchema,
  type AuthMeResponse,
  type GoogleLinkIdTokenInput,
  type PublicAuthConfigResponse,
  type WaMagicVerifyInput,
  type WaOtpRequestInput,
  type WaOtpRequestResponse,
  type WaOtpVerifyInput,
} from '@sakura/shared';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Public } from '../../../common/auth/public.decorator';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  appendSetCookieHeaders,
  buildClearSessionCookieHeaders,
  buildSessionCookieHeader,
} from '../application/auth-cookie.util';
import { AuthService } from '../application/auth.service';
import { BetterAuthService } from '../application/better-auth.service';
import { GoogleLinkService } from '../application/google-link.service';
import { WaMagicLinkService } from '../application/wa-magic-link.service';
import { WaOtpService } from '../application/wa-otp.service';
import { PasswordLoginDisabledError } from '../domain/auth.errors';
import { AUTH_REPOSITORY, type AuthRepository } from '../domain/auth.repositories';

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
    @Inject(WaMagicLinkService) private readonly waMagicLinkService: WaMagicLinkService,
    @Inject(GoogleLinkService) private readonly googleLinkService: GoogleLinkService,
    @Inject(BetterAuthService) private readonly betterAuthService: BetterAuthService,
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
  ) {}

  @Public()
  @Get('api/v1/auth/public-config')
  @ApiOperation({ summary: 'Konfigurasi login publik untuk Portal Orang Tua (Google & nomor WA cabang)' })
  async publicConfig(): Promise<PublicAuthConfigResponse> {
    const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || null;
    const googleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || null;
    const branches = await this.authRepo.listPublicBranchLoginInfos();
    return {
      googleEnabled: Boolean(googleClientId && googleSecret),
      googleClientId,
      branches,
    };
  }

  @Get('api/v1/auth/me')
  @ApiOperation({ summary: 'Profil sesi aktif (real user, effective user & status impersonation)' })
  async me(@Actor() actor: ActorContext): Promise<AuthMeResponse> {
    return this.authService.getMe(actor);
  }

  @Public()
  @Post('api/v1/auth/login')
  @HttpCode(HttpStatus.FORBIDDEN)
  @ApiOperation({ summary: 'Login dengan email & kata sandi (dinonaktifkan demi keamanan)' })
  async login(): Promise<never> {
    throw new PasswordLoginDisabledError();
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
  @HttpCode(HttpStatus.FORBIDDEN)
  @ApiOperation({ summary: 'Ganti kata sandi (dinonaktifkan — gunakan Google OAuth2)' })
  async changePassword(): Promise<never> {
    throw new PasswordLoginDisabledError();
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
  @Post('api/v1/auth/wa-magic/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tukar tautan masuk sekali pakai dari WhatsApp menjadi sesi Orang Tua' })
  async verifyWaMagic(
    @Body(new ZodValidationPipe(waMagicVerifySchema)) body: WaMagicVerifyInput,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AuthMeResponse> {
    const { token, authMe } = await this.waMagicLinkService.verifyMagicToken(
      body,
      extractReqMeta(req),
    );
    appendSetCookieHeaders(reply, buildSessionCookieHeader(token));
    return authMe;
  }

  @Post('api/v1/auth/google/link-id-token')
  @Roles('PARENT')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tautkan akun Google (One Tap ID Token) ke akun Orang Tua aktif' })
  async linkGoogleIdToken(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(googleLinkIdTokenSchema)) body: GoogleLinkIdTokenInput,
    @Req() req: FastifyRequest,
  ): Promise<AuthMeResponse> {
    return this.googleLinkService.linkWithIdToken(actor, body, extractReqMeta(req));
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
