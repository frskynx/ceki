import middie from '@fastify/middie';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_PORT } from '../shared/constants.js';
import { createApp, LOOPBACK_HOST } from './app.js';

async function startDevelopmentServer(): Promise<void> {
  const app = createApp();
  const vite = await createViteServer({
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server: app.server },
    },
  });

  await app.register(middie);
  app.use(vite.middlewares);
  app.addHook('onClose', async () => {
    await vite.close();
  });

  try {
    const address = await app.listen({ host: LOOPBACK_HOST, port: DEFAULT_PORT });
    console.log(`Ceki development server: ${address}`);
  } catch (error) {
    await vite.close();
    app.log.error(error);
    process.exitCode = 1;
  }
}

await startDevelopmentServer();
