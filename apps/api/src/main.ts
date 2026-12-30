import './bootstrap-env';
import 'reflect-metadata';
import { createApp } from './app.factory';

async function bootstrap() {
  const app = await createApp();
  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port, '0.0.0.0');
  console.log(`[sakura-api] Listening on http://localhost:${port} (Swagger: /docs)`);
}

bootstrap().catch((err) => {
  console.error('[sakura-api] Fatal startup error:', err);
  process.exit(1);
});
