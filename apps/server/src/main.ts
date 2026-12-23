import { createApp } from './app.js';

function positivePort(input: string | undefined): number {
  if (input === undefined) return 8787;
  const port = Number(input);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be an integer from 1 to 65535.');
  return port;
}

async function main(): Promise<void> {
  const host = process.env.CEKI_BIND_HOST ?? '127.0.0.1';
  if (host !== '127.0.0.1') throw new Error('Ceki server must bind only to 127.0.0.1.');
  const app = await createApp({
    dataDir: process.env.DATA_DIR ?? '/var/lib/ceki',
    ...(process.env.GOOGLE_CLIENT_ID === undefined ? {} : { googleClientId: process.env.GOOGLE_CLIENT_ID }),
    logger: true,
  });
  const port = positivePort(process.env.PORT);

  try {
    await app.listen({ host, port });
  } catch (error) {
    await app.close();
    throw error;
  }

  let closing = false;
  const shutdown = (): void => {
    if (closing) return;
    closing = true;
    void app.close().catch((error: unknown) => {
      app.log.error({ err: error }, 'Graceful shutdown failed');
      process.exitCode = 1;
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

void main().catch((error: unknown) => {
  console.error('Unable to start Ceki server.', error);
  process.exitCode = 1;
});
