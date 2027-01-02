import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    sourcemap: true,
    external: ['pg', 'dotenv', 'better-auth', 'better-auth/crypto', 'drizzle-orm', '@sakura/shared'],
  },
  {
    entry: ['src/migrate.ts', 'src/seed.ts'],
    format: ['esm'],
    dts: false,
    clean: false,
    sourcemap: true,
    external: ['pg', 'dotenv', 'better-auth', 'better-auth/crypto', 'drizzle-orm', '@sakura/shared'],
  },
]);
