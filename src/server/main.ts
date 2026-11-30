import { APP_NAME } from '../shared/constants.js';
import { createApp, LOOPBACK_HOST, parsePort } from './app.js';
import { createHostKey } from './host.js';

const hostKey = createHostKey();
const app = createApp({ hostKey });

try {
  const address = await app.listen({ host: LOOPBACK_HOST, port: parsePort(process.env.PORT) });
  console.log(`${APP_NAME} host URL: ${address}/?host=${hostKey}`);
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}
