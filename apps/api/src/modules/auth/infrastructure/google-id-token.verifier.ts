import { Injectable } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTokenInvalidError } from '../domain/auth.errors';
import type { GoogleIdTokenVerifier, VerifiedGoogleToken } from '../domain/auth.repositories';

@Injectable()
export class GoogleOAuth2IdTokenVerifier implements GoogleIdTokenVerifier {
  async verify(idToken: string): Promise<VerifiedGoogleToken> {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new GoogleTokenInvalidError('Login Google belum dikonfigurasi pada server.');
    }

    try {
      const client = new OAuth2Client(clientId);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: clientId,
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        throw new GoogleTokenInvalidError();
      }
      return {
        sub: payload.sub,
        email: payload.email,
        emailVerified: Boolean(payload.email_verified),
      };
    } catch (err) {
      if (err instanceof GoogleTokenInvalidError) throw err;
      throw new GoogleTokenInvalidError();
    }
  }
}
