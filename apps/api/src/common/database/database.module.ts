import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { createDbClient, type DbClient } from '@sakura/db';

export const DB_CLIENT = Symbol('DB_CLIENT');

const DEFAULT_DATABASE_URL =
  'postgresql://sakura_app:sakura_app_password@localhost:5432/sakura_dev';

@Global()
@Module({
  providers: [
    {
      provide: DB_CLIENT,
      useFactory: (): DbClient => {
        const connectionString = process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
        return createDbClient(connectionString);
      },
    },
  ],
  exports: [DB_CLIENT],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async onModuleDestroy(): Promise<void> {
    await this.dbClient.pool.end();
  }
}
