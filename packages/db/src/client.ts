import { sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import type { UserRole } from '@sakura/shared';
import * as schema from './schema/index.js';

export type SakuraDb = NodePgDatabase<typeof schema>;

export type SakuraTx = Parameters<Parameters<SakuraDb['transaction']>[0]>[0];

export interface RlsContext {
  userId: string | null;
  role: UserRole;
  branchId: string | null;
  impersonatedByUserId?: string | null;
}

export interface DbClient {
  db: SakuraDb;
  pool: Pool;
}

export function createDbClient(connectionString: string): DbClient {
  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });
  return { db, pool };
}

export async function withRlsContext<T>(
  db: SakuraDb,
  ctx: RlsContext,
  fn: (tx: SakuraTx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT
        set_config('app.current_user_id', ${ctx.userId ?? ''}, true),
        set_config('app.current_user_role', ${ctx.role}, true),
        set_config('app.current_branch_id', ${ctx.branchId ?? ''}, true),
        set_config('app.impersonated_by_user_id', ${ctx.impersonatedByUserId ?? ''}, true)`,
    );
    return fn(tx);
  });
}

/**
 * Server-only transaction wrapper for authentication lookups, session resolution,
 * and login auditing under RLS. 'SYSTEM_AUTH' is never accepted from client requests.
 */
export async function withSystemAuthContext<T>(
  db: SakuraDb,
  fn: (tx: SakuraTx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT
        set_config('app.current_user_id', '', true),
        set_config('app.current_user_role', 'SYSTEM_AUTH', true),
        set_config('app.current_branch_id', '', true),
        set_config('app.impersonated_by_user_id', '', true)`,
    );
    return fn(tx);
  });
}
