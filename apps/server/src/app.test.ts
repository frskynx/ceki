import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, it } from 'vitest';
import { createApp } from './app.js';

const instances: Array<{ close: () => Promise<void>; dataDir: string }> = [];

async function openApp(options: Parameters<typeof createApp>[0] = {}) {
  const dataDir = await mkdtemp(join(tmpdir(), 'ceki-m9-'));
  const app = await createApp({ ...options, dataDir });
  instances.push({ close: () => app.close(), dataDir });
  return app;
}

afterEach(async () => {
  await Promise.all(instances.splice(0).map(async ({ close, dataDir }) => {
    await close();
    await rm(dataDir, { recursive: true, force: true });
  }));
});

describe('M9 server foundation', () => {
  it('opens a WAL database in the configured data directory and exposes a DB-backed health check', async () => {
    const app = await openApp();
    const response = await app.inject({ method: 'GET', url: '/api/health' });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { ok: true });

    const db = new DatabaseSync(join(instances.at(-1)!.dataDir, 'ceki.sqlite3'));
    try {
      assert.equal(db.prepare('PRAGMA journal_mode').get()?.journal_mode, 'wal');
      assert.equal(db.prepare('PRAGMA foreign_keys').get()?.foreign_keys, 1);
    } finally {
      db.close();
    }
  });

  it('creates a persistent guest session, authenticates it, and rejects it after logout revokes it', async () => {
    const app = await openApp();
    const guestResponse = await app.inject({ method: 'POST', url: '/api/auth/guest', payload: { name: 'Tamu Uji' } });
    assert.equal(guestResponse.statusCode, 200);
    const guest = guestResponse.json<{ ok: true; token: string; user: { id: string; kind: string; guestId: string } }>();
    assert.equal(guest.user.kind, 'guest');
    assert.ok(guest.user.guestId);

    const headers = { authorization: `Bearer ${guest.token}` };
    const me = await app.inject({ method: 'GET', url: '/api/auth/me', headers });
    assert.equal(me.statusCode, 200);
    assert.equal(me.json<{ user: { id: string } }>().user.id, guest.user.id);

    const logout = await app.inject({ method: 'POST', url: '/api/auth/logout', headers });
    assert.equal(logout.statusCode, 200);
    const revoked = await app.inject({ method: 'GET', url: '/api/auth/me', headers });
    assert.equal(revoked.statusCode, 401);
    assert.match(revoked.body, /unauthorized|session_expired/);
  });

  it('verifies Google ID tokens with an injected local JWKS and auto-registers by subject', async () => {
    const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const publicJwk = pair.publicKey.export({ format: 'jwk' });
    const app = await openApp({
      googleClientId: 'ceki-test-client',
      googleJwks: [{ ...publicJwk, kid: 'local-test-key', alg: 'RS256', use: 'sig' }],
    });
    const token = signedGoogleToken(pair.privateKey, {
      sub: 'google-test-subject',
      aud: 'ceki-test-client',
      iss: 'https://accounts.google.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
      email: 'tester@example.invalid',
      email_verified: true,
      name: 'Pemain Tes',
      picture: 'https://example.invalid/avatar.png',
    });

    const first = await app.inject({ method: 'POST', url: '/api/auth/google', payload: { idToken: token } });
    assert.equal(first.statusCode, 200);
    const firstUser = first.json<{ user: { id: string; kind: string; displayName: string } }>().user;
    assert.equal(firstUser.kind, 'google');
    assert.equal(firstUser.displayName, 'Pemain Tes');

    const second = await app.inject({ method: 'POST', url: '/api/auth/google', payload: { idToken: token } });
    assert.equal(second.statusCode, 200);
    assert.equal(second.json<{ user: { id: string } }>().user.id, firstUser.id);
  });

  it('rejects invalid Google claims and does not expose legacy host/lobby endpoints', async () => {
    const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const publicJwk = pair.publicKey.export({ format: 'jwk' });
    const app = await openApp({
      googleClientId: 'ceki-test-client',
      googleJwks: [{ ...publicJwk, kid: 'local-test-key', alg: 'RS256', use: 'sig' }],
    });
    const invalid = signedGoogleToken(pair.privateKey, {
      sub: 'google-test-subject',
      aud: 'another-client',
      iss: 'https://accounts.google.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const response = await app.inject({ method: 'POST', url: '/api/auth/google', payload: { idToken: invalid } });
    assert.equal(response.statusCode, 401);

    for (const url of [
      '/api/host/claim', '/api/host/skip', '/api/host/release-seat', '/api/host/cancel',
      '/api/lobby/kick', '/api/game/start', '/api/game/next-match', '/api/game/back-to-lobby',
      '/api/game/claim-seat',
    ]) {
      const legacy = await app.inject({ method: 'POST', url, payload: {} });
      assert.equal(legacy.statusCode, 404, `${url} must not be registered`);
    }
  });
});

function signedGoogleToken(privateKey: ReturnType<typeof generateKeyPairSync>['privateKey'], claims: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'local-test-key', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const input = `${header}.${payload}`;
  const signature = sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url');
  return `${input}.${signature}`;
}
