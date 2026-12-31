import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import {
  authAccounts,
  authSessions,
  authVerifications,
  users,
} from '@sakura/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';

const DEFAULT_AUTH_DB_URL =
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_dev';

const authSchema = {
  users,
  authSessions,
  authAccounts,
  authVerifications,
};

/**
 * Wraps Better Auth with a dedicated private PostgreSQL pool initialized with
 * `app.current_user_role = 'SYSTEM_AUTH'` via PostgreSQL startup options so Better Auth's
 * Drizzle adapter can resolve users and OAuth callbacks while RLS stays enforced on the
 * business pool, with zero extra `SET` roundtrips or race conditions.
 */
@Injectable()
export class BetterAuthService implements OnModuleDestroy {
  private readonly authPool: Pool;
  private readonly authDb: NodePgDatabase<typeof authSchema>;
  public readonly auth: ReturnType<typeof this.buildAuth>;

  constructor(@Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger) {
    const connectionString = process.env.DATABASE_URL ?? DEFAULT_AUTH_DB_URL;
    this.authPool = new Pool({
      connectionString,
      options: '-c app.current_user_role=SYSTEM_AUTH',
    });
    this.authDb = drizzle(this.authPool, { schema: authSchema });
    this.auth = this.buildAuth();
  }

  private buildAuth() {
    const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    const baseURL = process.env.BETTER_AUTH_URL?.trim() || 'http://localhost:4000';
    const secret =
      process.env.BETTER_AUTH_SECRET?.trim() ||
      'dev-only-sakura-better-auth-secret-change-in-production-32bytes';
    const trustedOrigins = (
      process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://localhost:5174'
    )
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    return betterAuth({
      appName: 'SAKURA',
      baseURL,
      basePath: '/api/auth',
      secret,
      trustedOrigins,
      database: drizzleAdapter(this.authDb, {
        provider: 'pg',
        schema: {
          user: users,
          session: authSessions,
          account: authAccounts,
          verification: authVerifications,
        },
      }),
      user: {
        modelName: 'user',
        fields: {
          name: 'fullName',
        },
        additionalFields: {
          role: { type: 'string', required: false, input: false },
          branchId: { type: 'string', required: false, input: false },
          isActive: { type: 'boolean', required: false, input: false },
        },
      },
      session: {
        modelName: 'session',
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
      },
      account: {
        modelName: 'account',
        accountLinking: {
          enabled: true,
          trustedProviders: ['google'],
        },
      },
      verification: {
        modelName: 'verification',
      },
      emailAndPassword: {
        enabled: false,
        disableSignUp: true,
      },
      socialProviders:
        googleClientId && googleClientSecret
          ? {
              google: {
                clientId: googleClientId,
                clientSecret: googleClientSecret,
                disableImplicitSignUp: true,
              },
            }
          : {},
      advanced: {
        database: {
          generateId: 'uuid',
        },
        cookiePrefix: 'sakura',
        defaultCookieAttributes: {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          ...(process.env.COOKIE_DOMAIN?.trim()
            ? { domain: process.env.COOKIE_DOMAIN.trim() }
            : {}),
        },
      },
      databaseHooks: {
        user: {
          create: {
            before: async () => {
              // Invite-only platform: reject public self-registration (Google or email)
              throw new Error('ACCOUNT_NOT_PROVISIONED');
            },
          },
        },
        session: {
          create: {
            before: async (session) => {
              const userRows = await this.authDb.query.users.findFirst({
                where: (u, { eq }) => eq(u.id, session.userId),
              });
              if (!userRows || !userRows.isActive) {
                throw new Error('ACCOUNT_INACTIVE');
              }
              return { data: session };
            },
            after: async (session) => {
              void this.auditLogger
                .log({
                  eventType: 'LOGIN_SUCCESS',
                  realUserId: session.userId,
                  effectiveUserId: session.userId,
                  metadata: { provider: 'better-auth' },
                  ipAddress: session.ipAddress ?? null,
                })
                .catch(() => undefined);
            },
          },
        },
      },
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.authPool.end();
  }
}
