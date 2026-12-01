import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { buildDeck } from '../engine/cards.js';
import { completeDeck } from '../engine/test-helpers.js';
import { nextStarterSeat } from '../engine/game.js';
import { DEFAULT_RULES, MAX_SSE_CONNECTIONS, MIN_PLAYERS } from '../shared/constants.js';
import type { CardId } from '../engine/cards.js';
import type { GameRecord, ServerView } from '../shared/types.js';
import { createApp, LOOPBACK_HOST, parseBindHost, type AppOptions } from './app.js';
import { GameStore } from './store.js';

const HOST_KEY = 'a'.repeat(32);
const HOST_SESSION = 'f'.repeat(32);
const PLAYER_SESSIONS = ['1', '2', '3'].map((digit) => digit.padStart(32, '0'));
const FOUR_PLAYER_SESSIONS = ['1', '2', '3', '4'].map((digit) => digit.padStart(32, '0'));
const TIME = new Date('2026-11-30T00:00:00.000Z');
const GAME_ID = '123e4567-e89b-42d3-a456-426614174000';
const apps: FastifyInstance[] = [];
const directories: string[] = [];
let playerIdCounter = 0;

function cookie(sessionId: string): string {
  return `ceki_sid=${sessionId}`;
}

async function makeDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'ceki-app-'));
  directories.push(directory);
  return directory;
}

async function makeAppAt(dataDir: string, options: AppOptions = {}): Promise<FastifyInstance> {
  playerIdCounter = 0;
  const app = createApp({
    dataDir,
    hostKey: HOST_KEY,
    now: () => new Date(TIME),
    gameId: () => GAME_ID,
    playerId: () => String(playerIdCounter++).padStart(8, '0'),
    deckFactory: () => buildDeck(),
    ...options,
  });
  apps.push(app);
  await app.ready();
  return app;
}

async function makeApp(options: AppOptions = {}): Promise<{ app: FastifyInstance; dataDir: string }> {
  const dataDir = await makeDirectory();
  return { app: await makeAppAt(dataDir, options), dataDir };
}

function post(app: FastifyInstance, path: string, sessionId: string, payload: object = {}) {
  return app.inject({ method: 'POST', url: path, payload, headers: { cookie: cookie(sessionId) } });
}

async function claimHost(app: FastifyInstance, sessionId = HOST_SESSION): Promise<void> {
  const response = await post(app, '/api/host/claim', sessionId, { key: HOST_KEY });
  expect(response.statusCode).toBe(200);
}

async function joinReadyPlayers(app: FastifyInstance, sessions = PLAYER_SESSIONS): Promise<void> {
  for (const [index, sessionId] of sessions.entries()) {
    const joined = await post(app, '/api/lobby/join', sessionId, { name: `Pemain ${index + 1}` });
    expect(joined.statusCode).toBe(200);
  }
  for (const sessionId of sessions) {
    const ready = await post(app, '/api/lobby/ready', sessionId, { ready: true });
    expect(ready.statusCode).toBe(200);
  }
}

async function startGame(app: FastifyInstance, sessions = PLAYER_SESSIONS): Promise<void> {
  await claimHost(app);
  await joinReadyPlayers(app, sessions);
  const response = await post(app, '/api/game/start', HOST_SESSION);
  expect(response.statusCode).toBe(200);
}

async function finishFixtureCekiMatch(app: FastifyInstance, deck: readonly CardId[]): Promise<void> {
  for (let turn = 1; turn <= 24; turn += 1) {
    const seat = (turn - 1) % FOUR_PLAYER_SESSIONS.length;
    const sessionId = FOUR_PLAYER_SESSIONS[seat]!;
    expect((await post(app, '/api/game/action', sessionId, { type: 'draw_deck' })).statusCode).toBe(200);
    if (turn === 4) {
      expect((await post(app, '/api/game/action', sessionId, {
        type: 'table_set', groups: [['2c', '3c', '4c', '5c']],
      })).statusCode).toBe(200);
    }
    if (turn === 24) {
      expect((await post(app, '/api/game/action', sessionId, {
        type: 'table_set', groups: [['7s', '7h', '7d']],
      })).statusCode).toBe(200);
    }
    const card = turn === 24 ? '9c' : deck[28 + turn - 1]!;
    expect((await post(app, '/api/game/action', sessionId, { type: 'discard', card })).statusCode).toBe(200);
  }
}

class SseViewReader {
  private buffer = '';
  private readonly decoder = new TextDecoder();

  constructor(private readonly reader: ReadableStreamDefaultReader<Uint8Array>) {}

  async next(): Promise<ServerView> {
    while (true) {
      const boundary = this.buffer.indexOf('\n\n');
      if (boundary >= 0) {
        const message = this.buffer.slice(0, boundary);
        this.buffer = this.buffer.slice(boundary + 2);
        const line = message.split('\n').find((part) => part.startsWith('data: '));
        if (line !== undefined) return JSON.parse(line.slice(6)) as ServerView;
      }
      const chunk = await this.reader.read();
      if (chunk.done) throw new Error('SSE connection closed before the next view.');
      this.buffer += this.decoder.decode(chunk.value, { stream: true });
    }
  }

  cancel(): Promise<void> {
    return this.reader.cancel();
  }
}

afterEach(async () => {
  await Promise.all(apps.splice(0).map(async (app) => {
    try {
      await app.close();
    } catch {
      // The SSE integration test may already have closed its server.
    }
  }));
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe('M3 HTTP server', () => {
  it('issues a session cookie and serves the existing local page with CSP', async () => {
    const { app } = await makeApp();
    const response = await app.inject({ method: 'GET', url: '/' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.headers['set-cookie']).toMatch(/^ceki_sid=[0-9a-f]{32}; HttpOnly; SameSite=Lax; Path=\//i);
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    expect(response.body).toContain('<title>Ceki — Ruang tunggu</title>');
  });

  it('rejects game start with too few players or players who are not all ready', async () => {
    const { app } = await makeApp();
    await claimHost(app);
    for (const [index, sessionId] of PLAYER_SESSIONS.slice(0, MIN_PLAYERS - 1).entries()) {
      await post(app, '/api/lobby/join', sessionId!, { name: `Pemain ${index}` });
      await post(app, '/api/lobby/ready', sessionId!, { ready: true });
    }
    expect((await post(app, '/api/game/start', HOST_SESSION)).json()).toEqual({
      error: { code: 'bad_player_count' },
    });

    const lastSession = PLAYER_SESSIONS[MIN_PLAYERS - 1]!;
    await post(app, '/api/lobby/join', lastSession, { name: 'Pemain terakhir' });
    expect((await post(app, '/api/game/start', HOST_SESSION)).json()).toEqual({
      error: { code: 'not_all_ready' },
    });
  });

  it('handles joins, duplicate sessions, name validation, capacity, and host replacement', async () => {
    const { app } = await makeApp();
    const rootClaim = await app.inject({
      method: 'GET',
      url: `/?host=${HOST_KEY}`,
      headers: { cookie: cookie(HOST_SESSION) },
    });
    expect(rootClaim.statusCode).toBe(303);
    expect(rootClaim.headers.location).toBe('/');
    expect(rootClaim.body).not.toContain(HOST_KEY);
    const badUrlKey = await app.inject({
      method: 'GET',
      url: '/?host=wrong',
      headers: { cookie: cookie('9'.repeat(32)) },
    });
    expect(badUrlKey.json()).toEqual({ error: { code: 'bad_host_key' } });

    const invalidKey = await post(app, '/api/host/claim', '9'.repeat(32), { key: 'bad' });
    expect(invalidKey.json()).toEqual({ error: { code: 'bad_host_key' } });
    const nonHostKick = await post(app, '/api/lobby/kick', '9'.repeat(32), { playerId: '00000000' });
    expect(nonHostKick.json()).toEqual({ error: { code: 'not_host' } });

    const joined = await post(app, '/api/lobby/join', PLAYER_SESSIONS[0]!, { name: '  Ayu 🙂  ' });
    expect(joined.statusCode).toBe(200);
    expect((await post(app, '/api/lobby/join', PLAYER_SESSIONS[0]!, { name: 'Nama lain' })).statusCode).toBe(200);
    expect((await post(app, '/api/lobby/join', PLAYER_SESSIONS[1]!, { name: 'ayu 🙂' })).json()).toEqual({
      error: { code: 'name_taken' },
    });
    expect((await post(app, '/api/lobby/join', PLAYER_SESSIONS[1]!, { name: '   ' })).json()).toEqual({
      error: { code: 'invalid_name' },
    });

    await claimHost(app, '8'.repeat(32));
    expect((await post(app, '/api/lobby/kick', HOST_SESSION, { playerId: '00000000' })).json()).toEqual({
      error: { code: 'not_host' },
    });
    const kicked = await post(app, '/api/lobby/kick', '8'.repeat(32), { playerId: '00000000' });
    expect(kicked.statusCode).toBe(200);
    expect(kicked.body).not.toContain(HOST_KEY);

    const remainingSessions = [PLAYER_SESSIONS[1]!, PLAYER_SESSIONS[2]!, '6'.repeat(32), '5'.repeat(32)];
    for (const [index, sessionId] of remainingSessions.entries()) {
      expect((await post(app, '/api/lobby/join', sessionId, { name: `Pemain ${index}` })).statusCode).toBe(200);
    }
    expect((await post(app, '/api/lobby/join', '7'.repeat(32), { name: 'Pemain ekstra' })).json()).toEqual({
      error: { code: 'room_full' },
    });
  });

  it('starts with a complete shuffled deck, persists accepted actions before replying, and rejects late joins', async () => {
    const { app, dataDir } = await makeApp();
    await startGame(app);

    const startRecord = JSON.parse(await readFile(join(dataDir, 'current.json'), 'utf8')) as GameRecord;
    expect(startRecord.events).toHaveLength(1);
    expect(startRecord.events[0]?.type).toBe('match_started');
    if (startRecord.events[0]?.type !== 'match_started') throw new Error('Expected match_started first.');
    expect(startRecord.events[0].deck).toHaveLength(buildDeck().length);
    expect(new Set(startRecord.events[0].deck).size).toBe(buildDeck().length);
    expect(startRecord.players.map(({ seat }) => seat)).toEqual([0, 1, 2]);

    const notHost = await post(app, '/api/game/start', PLAYER_SESSIONS[0]!);
    expect(notHost.json()).toEqual({ error: { code: 'not_host' } });
    const lateJoin = await post(app, '/api/lobby/join', '7'.repeat(32), { name: 'Terlambat' });
    expect(lateJoin.json()).toEqual({ error: { code: 'game_in_progress' } });

    const drawn = await post(app, '/api/game/action', PLAYER_SESSIONS[0]!, { type: 'draw_deck' });
    expect(drawn.statusCode).toBe(200);
    const afterDraw = JSON.parse(await readFile(join(dataDir, 'current.json'), 'utf8')) as GameRecord;
    expect(afterDraw.events).toHaveLength(2);
    expect(afterDraw.events[1]?.type).toBe('drew_from_deck');

    const drawnCard = startRecord.events[0].deck[27]!;
    const discarded = await post(app, '/api/game/action', PLAYER_SESSIONS[0]!, { type: 'discard', card: drawnCard });
    expect(discarded.statusCode).toBe(200);
    const afterDiscard = JSON.parse(await readFile(join(dataDir, 'current.json'), 'utf8')) as GameRecord;
    expect(afterDiscard.events).toHaveLength(3);
    expect(afterDiscard.events[2]?.type).toBe('discarded');
    expect((await new GameStore(dataDir).load())?.state.currentMatch?.turn.seat).toBe(1);
  });

  it('starts the next match with the ranked starter after a completed match', async () => {
    const prefix = [
      'As', 'Ah', 'Ad', 'Ac', '2s', '4s', '6s',
      '2d', '3d', '4d', '5d', '6d', '8d', '9d',
      '2h', '3h', '4h', '5h', '6h', '8h', '9h',
      '2c', '3c', '4c', '5c', '7h', '7d', '9c',
    ];
    const deck = completeDeck(prefix, '7s');
    const { app, dataDir } = await makeApp({
      deckFactory: () => [...deck],
      rules: { ...DEFAULT_RULES, targetScore: 1_000 },
    });
    await startGame(app, FOUR_PLAYER_SESSIONS);
    await finishFixtureCekiMatch(app, deck);

    const ended = await new GameStore(dataDir).load();
    if (ended === null) throw new Error('Expected the completed match to be persisted.');
    expect(ended.state.currentMatch?.status).toBe('ended');
    expect(ended.state.status).toBe('active');
    const starterSeat = nextStarterSeat(ended.state);
    expect((await post(app, '/api/game/next-match', HOST_SESSION)).statusCode).toBe(200);

    const next = await new GameStore(dataDir).load();
    expect(next?.state.currentMatch?.matchIndex).toBe(2);
    expect(next?.state.currentMatch?.turn.seat).toBe(starterSeat);
  });

  it('enforces host actions, releases and claims a seat, archives cancellation, and returns to lobby', async () => {
    const { app, dataDir } = await makeApp();
    await startGame(app);

    expect((await post(app, '/api/host/skip', HOST_SESSION)).statusCode).toBe(200);
    expect((await post(app, '/api/host/release-seat', HOST_SESSION, { seat: 2 })).statusCode).toBe(200);
    const claimant = '4'.repeat(32);
    expect((await post(app, '/api/game/claim-seat', claimant, { seat: 2 })).statusCode).toBe(200);
    expect((await post(app, '/api/host/skip', '9'.repeat(32))).json()).toEqual({ error: { code: 'not_host' } });

    const cancel = await post(app, '/api/host/cancel', HOST_SESSION);
    expect(cancel.statusCode).toBe(200);
    expect(await readdir(dataDir)).toContain('archive');
    expect(await readFile(join(dataDir, 'archive', `${GAME_ID}.json`), 'utf8')).toContain('game_cancelled');
    await expect(readFile(join(dataDir, 'current.json'), 'utf8')).rejects.toMatchObject({ code: 'ENOENT' });

    const backToLobby = await post(app, '/api/game/back-to-lobby', HOST_SESSION);
    expect(backToLobby.statusCode).toBe(200);
    expect((await post(app, '/api/lobby/join', '7'.repeat(32), { name: 'Pemain baru' })).statusCode).toBe(200);
  });

  it('restores the persisted game and serves private views over a real SSE connection', async () => {
    const { app: firstApp, dataDir } = await makeApp();
    await startGame(firstApp);
    await post(firstApp, '/api/game/action', PLAYER_SESSIONS[0]!, { type: 'draw_deck' });
    await post(firstApp, '/api/game/action', PLAYER_SESSIONS[0]!, {
      type: 'discard',
      card: buildDeck()[27],
    });
    const beforeRestart = await new GameStore(dataDir).load();
    expect(beforeRestart).not.toBeNull();
    await firstApp.close();
    apps.splice(apps.indexOf(firstApp), 1);

    const recoveredKey = 'b'.repeat(32);
    const recoveredApp = await makeAppAt(dataDir, { hostKey: recoveredKey });
    const recovered = await new GameStore(dataDir).load();
    expect(recovered?.state).toEqual(beforeRestart?.state);
    expect((await post(recoveredApp, '/api/host/claim', HOST_SESSION, { key: recoveredKey })).statusCode).toBe(200);
    const address = await recoveredApp.listen({ host: LOOPBACK_HOST, port: 0 });
    const controller = new AbortController();
    const response = await fetch(`${address}/api/events`, {
      headers: { cookie: cookie(PLAYER_SESSIONS[0]!) },
      signal: controller.signal,
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    expect(response.headers.get('cache-control')).toBe('no-cache, no-transform');
    expect(response.headers.get('x-accel-buffering')).toBe('no');
    if (response.body === null) throw new Error('Expected an SSE response body.');
    const stream = new SseViewReader(response.body.getReader());
    const initialView = await stream.next();
    if (initialView.phase !== 'in_game') throw new Error('Expected a recovered game view.');
    expect(initialView.match?.deckCount).toBe(recovered?.state.currentMatch?.deck.length);
    expect(initialView.players[0]?.connected).toBe(true);
    expect(initialView.players[1]?.connected).toBe(false);
    expect(initialView.players[0]?.hand).toEqual(buildDeck().filter((card) => initialView.players[0]?.hand?.includes(card)));
    expect(initialView.players[1]?.hand).toBeUndefined();
    const serialized = JSON.stringify(initialView);
    expect(serialized).not.toContain(PLAYER_SESSIONS[1]);
    expect(serialized).not.toContain(HOST_KEY);
    expect(serialized).not.toContain('"deck"');
    expect((await post(recoveredApp, '/api/host/release-seat', HOST_SESSION, { seat: 0 })).json()).toEqual({
      error: { code: 'seat_connected' },
    });

    const draw = await post(recoveredApp, '/api/game/action', PLAYER_SESSIONS[1]!, { type: 'draw_deck' });
    expect(draw.statusCode).toBe(200);
    const updatedView = await stream.next();
    if (updatedView.phase !== 'in_game') throw new Error('Expected the game view to remain active.');
    expect(updatedView.match?.deckCount).toBe((initialView.match?.deckCount ?? 0) - 1);

    await stream.cancel();
    controller.abort();
  });

  it('caps real SSE connections at the configured maximum', async () => {
    const { app } = await makeApp();
    const address = await app.listen({ host: LOOPBACK_HOST, port: 0 });
    const controllers: AbortController[] = [];
    for (let index = 0; index < MAX_SSE_CONNECTIONS; index += 1) {
      const controller = new AbortController();
      controllers.push(controller);
      const response = await fetch(`${address}/api/events`, {
        headers: { cookie: cookie(String(index).padStart(32, '0')) },
        signal: controller.signal,
      });
      expect(response.status).toBe(200);
    }
    const overflow = await fetch(`${address}/api/events`, {
      headers: { cookie: cookie('9'.repeat(32)) },
    });
    expect(overflow.status).toBe(429);
    for (const controller of controllers) controller.abort();
  });

  it('defaults the bind address to loopback and accepts a specific IPv4 address', () => {
    expect(parseBindHost(undefined)).toBe(LOOPBACK_HOST);
    expect(parseBindHost('172.21.0.1')).toBe('172.21.0.1');
  });

  it.each(['', '0.0.0.0', 'localhost', '172.21.0.999'])('rejects unsafe or invalid bind address %s', (host) => {
    expect(() => parseBindHost(host)).toThrow(RangeError);
  });

  it('binds to loopback by default', async () => {
    const { app } = await makeApp();
    await app.listen({ host: parseBindHost(undefined), port: 0 });

    const address = app.server.address();
    expect(address).not.toBeNull();
    expect(typeof address).not.toBe('string');
    if (address === null || typeof address === 'string') throw new Error('Expected a TCP address.');
    expect(address.address).toBe(LOOPBACK_HOST);
  });
});
