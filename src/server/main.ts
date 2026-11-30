import { APP_NAME, DEFAULT_PORT } from '../shared/constants.js';
import { createApp, LOOPBACK_HOST } from './app.js';

const app = createApp();

try {
  const address = await app.listen({ host: LOOPBACK_HOST, port: DEFAULT_PORT });
  console.log(`${APP_NAME} host URL: ${address}`);
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}
