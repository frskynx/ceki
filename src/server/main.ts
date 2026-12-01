import { APP_NAME } from '../shared/constants.js';
import { createApp, parseBindHost, parsePort } from './app.js';
import { createHostKey } from './host.js';

const hostKey = createHostKey();
const app = createApp({ hostKey });

try {
  const address = await app.listen({ host: parseBindHost(process.env.CEKI_BIND_HOST), port: parsePort(process.env.PORT) });
  console.log(`${APP_NAME} host URL: ${address}/?host=${hostKey}`);
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}
