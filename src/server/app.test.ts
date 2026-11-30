import { afterEach, describe, expect, it } from 'vitest';
import { APP_NAME } from '../shared/constants.js';
import { createApp, LOOPBACK_HOST } from './app.js';

describe('M0 server scaffold', () => {
  let closeApp: (() => Promise<void>) | undefined;

  afterEach(async () => {
    await closeApp?.();
    closeApp = undefined;
  });

  it('serves a placeholder page at the root path', async () => {
    const app = createApp();
    closeApp = () => app.close();

    const response = await app.inject({ method: 'GET', url: '/' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.body).toContain(`<title>${APP_NAME}</title>`);
  });

  it('listens on the loopback address only', async () => {
    const app = createApp();
    closeApp = () => app.close();
    await app.listen({ host: LOOPBACK_HOST, port: 0 });

    const address = app.server.address();
    expect(address).not.toBeNull();
    expect(typeof address).not.toBe('string');
    if (address === null || typeof address === 'string') {
      throw new Error('Expected a TCP address from the server.');
    }
    expect(address.address).toBe(LOOPBACK_HOST);
  });
});
