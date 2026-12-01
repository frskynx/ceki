import { randomInt, randomUUID, randomBytes } from 'node:crypto';
import { isIPv4 } from 'node:net';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { APP_NAME, BODY_LIMIT_BYTES, DEFAULT_RULES, DEFAULT_PORT, MAX_PLAYERS, MIN_PLAYERS, SESSION_COOKIE, SESSION_MAX_AGE_DAYS } from '../shared/constants.js';
import type { Rules } from '../shared/constants.js';
import type { GameEvent, GamePlayer, GameRecord, GameState, ServerView } from '../shared/types.js';
import { buildDeck, type CardId } from '../engine/cards.js';
import { createInitialGameState, nextStarterSeat } from '../engine/game.js';
import { applyGameEvent, createPlayerEvent } from '../engine/match.js';
import { buildView } from '../engine/views.js';
import { HostAuthority, createHostKey } from './host.js';
import { LobbyManager } from './lobby.js';
import { GameStore } from './store.js';
import { SseHub } from './sse.js';
import { isRecord, normalizePlayerName, parsePlayerAction } from './validation.js';

export const LOOPBACK_HOST = '127.0.0.1';
const CLIENT_DIRECTORY = resolve(process.cwd(), 'dist/client');
const FALLBACK_PAGE = `<!doctype html>
<html lang="id">
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${APP_NAME}</title></head>
  <body><main><h1>${APP_NAME}</h1><p>Server aktif; antarmuka belum tersedia.</p></main></body>
</html>`;
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};
const DEFAULT_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
const DEVELOPMENT_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' ws:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

export interface AppOptions {
  dataDir?: string;
  hostKey?: string;
  now?: () => Date;
  gameId?: () => string;
  playerId?: () => string;
  deckFactory?: () => CardId[];
  rules?: Readonly<Rules>;
  development?: boolean;
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

async function readClientFile(filePath: string): Promise<Buffer | null> {
  try {
    return await readFile(filePath);
  } catch (error) {
    if (isMissingFile(error)) return null;
    throw error;
  }
}

function shuffledDeck(): CardId[] {
  const deck = buildDeck();
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const target = randomInt(index + 1);
    [deck[index], deck[target]] = [deck[target]!, deck[index]!];
  }
  return deck;
}

function sessionFromCookie(cookieHeader: string | string[] | undefined): string | null {
  const header = Array.isArray(cookieHeader) ? cookieHeader.join(';') : cookieHeader ?? '';
  for (const part of header.split(';')) {
    const [name, value] = part.trim().split('=', 2);
    if (name === SESSION_COOKIE && value !== undefined && /^[0-9a-f]{32}$/i.test(value)) return value;
  }
  return null;
}

function getSessionId(request: FastifyRequest, reply: FastifyReply): string {
  const existing = sessionFromCookie(request.headers.cookie);
  if (existing !== null) return existing;
  const sessionId = randomBytes(16).toString('hex');
  const maxAge = SESSION_MAX_AGE_DAYS * 24 * 60 * 60;
  const cookie = `${SESSION_COOKIE}=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
  reply.header('Set-Cookie', cookie);
  reply.raw.setHeader('Set-Cookie', cookie);
  return sessionId;
}

function sendError(reply: FastifyReply, code: string, status = 400): FastifyReply {
  return reply.code(status).send({ error: { code } });
}

function sendSuccess(reply: FastifyReply): FastifyReply {
  return reply.code(200).send({ ok: true });
}

function isBody(value: unknown): value is Record<string, unknown> {
  return isRecord(value);
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every((key) => keys.includes(key));
}

function engineErrorCode(error: string): string {
  const known = new Set([
    'invalid_card', 'invalid_combo', 'card_not_available', 'not_your_turn', 'wrong_phase', 'deck_empty',
    'too_early', 'unknown_target', 'no_jago', 'reel_needs_seri', 'lock_violated', 'card_not_in_hand',
    'no_card_to_discard', 'skip_wrong_phase', 'seat_not_released', 'already_seated',
  ]);
  return known.has(error) ? error : 'bad_request';
}


function validSeat(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value < MAX_PLAYERS;
}

export function createApp(options: AppOptions = {}) {
  const app = Fastify({ bodyLimit: BODY_LIMIT_BYTES });
  const dataDir = options.dataDir ?? process.env.TCEKI_DATA_DIR ?? resolve(process.cwd(), 'data');
  const clock = options.now ?? (() => new Date());
  const rules = options.rules ?? DEFAULT_RULES;
  const store = new GameStore(dataDir, { now: () => clock().getTime() });
  const host = new HostAuthority(options.hostKey ?? createHostKey());
  const kickNotices = new Set<string>();
  let record: GameRecord | null = null;
  let gameState: GameState | null = null;
  let hub: SseHub | null = null;
  let serialQueue: Promise<void> = Promise.resolve();

  const publish = (): void => hub?.broadcast();
  const lobby = new LobbyManager({
    now: () => clock().getTime(),
    onChange: publish,
    ...(options.playerId === undefined ? {} : { createPlayerId: options.playerId }),
  });

  function viewFor(sessionId: string): ServerView {
    if (gameState !== null) {
      return buildView({
        state: gameState,
        sessionId,
        hostSessionId: host.sessionId,
        ...(hub === null ? {} : { connectedSessionIds: hub.connectedSessionIds() }),
      });
    }
    return buildView({
      lobbyPlayers: lobby.getPlayers(),
      sessionId,
      hostSessionId: host.sessionId,
      notice: kickNotices.has(sessionId) ? 'kicked' : null,
    });
  }

  hub = new SseHub({
    getView: viewFor,
    onConnectionChange: (sessionId, connected) => lobby.setConnected(sessionId, connected),
  });

  function enqueue<T>(work: () => Promise<T>): Promise<T> {
    const result = serialQueue.then(work, work);
    serialQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  async function appendEvent(event: GameEvent, reply: FastifyReply): Promise<FastifyReply> {
    if (record === null || gameState === null) return sendError(reply, 'no_game');
    const applied = applyGameEvent(gameState, event, rules);
    if (!applied.ok) {
      const code = engineErrorCode(applied.error);
      return sendError(reply, code);
    }
    const nextRecord: GameRecord = { ...record, events: [...record.events, event] };
    await store.writeCurrent(nextRecord);
    record = nextRecord;
    gameState = applied.value;
    if (gameState.status === 'finished' || gameState.status === 'cancelled') {
      await store.archive(record.gameId);
    }
    publish();
    return sendSuccess(reply);
  }

  function makeEventTime(): string {
    return clock().toISOString();
  }

  function makePlayerId(existing: readonly string[]): string {
    let playerId = randomBytes(4).toString('hex');
    while (existing.includes(playerId)) playerId = randomBytes(4).toString('hex');
    return playerId;
  }

  app.addHook('onRequest', async (_request, reply) => {
    reply.header('Content-Security-Policy', options.development ? DEVELOPMENT_CSP : DEFAULT_CSP);
  });

  app.addHook('onReady', async () => {
    const recovered = await store.load();
    if (recovered === null) return;
    if (recovered.state.status === 'finished' || recovered.state.status === 'cancelled') {
      await store.archive(recovered.record.gameId);
      return;
    }
    record = recovered.record;
    gameState = recovered.state;
    lobby.startGame();
  });

  app.addHook('onClose', async () => {
    lobby.close();
    hub?.close();
  });

  app.setErrorHandler((error, request, reply) => {
    if (request.url.startsWith('/api/')) {
      const statusCode = error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number'
        ? error.statusCode
        : 500;
      const status = statusCode >= 400 && statusCode < 500 ? statusCode : 500;
      return sendError(reply, 'bad_request', status);
    }
    return reply.code(500).send();
  });

  app.setNotFoundHandler((request, reply) => request.url.startsWith('/api/')
    ? sendError(reply, 'bad_request', 404)
    : reply.code(404).send());

  app.get('/', async (request, reply) => {
    const sessionId = getSessionId(request, reply);
    const url = new URL(request.raw.url ?? '/', `http://${LOOPBACK_HOST}`);
    if (url.searchParams.has('host')) {
      if (!host.claim(sessionId, url.searchParams.get('host'))) return sendError(reply, 'bad_host_key');
      publish();
      return reply.code(303).header('Location', '/').send();
    }
    const page = await readClientFile(resolve(CLIENT_DIRECTORY, 'index.html'));
    return reply.type('text/html; charset=utf-8').send(page ?? FALLBACK_PAGE);
  });

  app.get('/api/events', (request, reply) => {
    const sessionId = getSessionId(request, reply);
    if (hub === null || !hub.canOpen) return sendError(reply, 'bad_request', 429);
    reply.hijack();
    hub.open(sessionId, reply.raw);
    return reply;
  });

  app.post('/api/host/claim', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['key']) || typeof body.key !== 'string') return sendError(reply, 'bad_request');
    if (!host.claim(sessionId, body.key)) return sendError(reply, 'bad_host_key');
    publish();
    return sendSuccess(reply);
  }));

  app.post('/api/lobby/join', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['name'])) return sendError(reply, 'bad_request');
    const normalized = normalizePlayerName(body.name);
    if (normalized === null && lobby.findBySession(sessionId) === undefined) return sendError(reply, 'invalid_name');
    const result = lobby.join(sessionId, normalized);
    if (!result.ok) return sendError(reply, result.error);
    if (hub?.connectedSessionIds().has(sessionId)) lobby.setConnected(sessionId, true);
    kickNotices.delete(sessionId);
    publish();
    return sendSuccess(reply);
  }));

  app.post('/api/lobby/leave', async (request, reply) => enqueue(async () => {
    const result = lobby.leave(getSessionId(request, reply));
    return result.ok ? sendSuccess(reply) : sendError(reply, result.error);
  }));

  app.post('/api/lobby/ready', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['ready']) || typeof body.ready !== 'boolean') {
      return sendError(reply, 'bad_request');
    }
    const result = lobby.setReady(sessionId, body.ready);
    return result.ok ? sendSuccess(reply) : sendError(reply, result.error);
  }));

  app.post('/api/lobby/kick', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['playerId']) || typeof body.playerId !== 'string') {
      return sendError(reply, 'bad_request');
    }
    const result = lobby.kick(body.playerId);
    if (!result.ok) return sendError(reply, result.error);
    kickNotices.add(result.value);
    publish();
    return sendSuccess(reply);
  }));

  app.post('/api/game/start', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    if (lobby.currentPhase !== 'lobby') return sendError(reply, 'game_in_progress');
    const lobbyPlayers = lobby.getPlayers();
    if (lobbyPlayers.length < MIN_PLAYERS || lobbyPlayers.length > MAX_PLAYERS) return sendError(reply, 'bad_player_count');
    if (!lobby.allReady()) return sendError(reply, 'not_all_ready');

    const players: GamePlayer[] = lobbyPlayers.map(({ playerId, sessionId: playerSessionId, name }, seat) => ({
      seat,
      playerId,
      sessionId: playerSessionId,
      name,
    }));
    const initial = createInitialGameState(players, rules);
    if (!initial.ok) return sendError(reply, engineErrorCode(initial.error));
    const deck = options.deckFactory?.() ?? shuffledDeck();
    const event: GameEvent = { type: 'match_started', matchIndex: 1, starterSeat: 0, deck, at: makeEventTime() };
    const applied = applyGameEvent(initial.value, event, rules);
    if (!applied.ok) return sendError(reply, engineErrorCode(applied.error));
    const nextRecord: GameRecord = {
      schemaVersion: 1,
      gameId: (options.gameId ?? randomUUID)(),
      createdAt: makeEventTime(),
      players,
      events: [event],
    };
    await store.writeCurrent(nextRecord);
    record = nextRecord;
    gameState = applied.value;
    lobby.startGame();
    publish();
    return sendSuccess(reply);
  }));

  app.post('/api/game/action', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (record === null || gameState === null) return sendError(reply, 'no_game');
    const seat = gameState.seats.find((candidate) => candidate.sessionId === sessionId && !candidate.released);
    if (seat === undefined) return sendError(reply, 'not_in_lobby');
    const action = parsePlayerAction(request.body);
    if (action === null) return sendError(reply, 'bad_request');
    const event = createPlayerEvent(gameState, seat.seat, action, makeEventTime());
    if (!event.ok) return sendError(reply, engineErrorCode(event.error));
    return appendEvent(event.value, reply);
  }));

  app.post('/api/game/next-match', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    if (gameState === null || gameState.status !== 'active') return sendError(reply, 'no_game');
    const match = gameState.currentMatch;
    if (match === null || match.status !== 'ended') return sendError(reply, 'bad_request');
    const event: GameEvent = {
      type: 'match_started',
      matchIndex: match.matchIndex + 1,
      starterSeat: nextStarterSeat(gameState),
      deck: options.deckFactory?.() ?? shuffledDeck(),
      at: makeEventTime(),
    };
    return appendEvent(event, reply);
  }));

  app.post('/api/host/skip', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    if (gameState === null || gameState.status !== 'active' || gameState.currentMatch === null) return sendError(reply, 'no_game');
    const currentSeat = gameState.currentMatch.turn.seat;
    const hostSeat = gameState.seats.find((seat) => seat.sessionId === sessionId && !seat.released);
    if (hostSeat?.seat === currentSeat) return sendError(reply, 'not_your_turn');
    return appendEvent({ type: 'turn_skipped', seat: currentSeat, at: makeEventTime() }, reply);
  }));

  app.post('/api/host/release-seat', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['seat']) || !validSeat(body.seat)) return sendError(reply, 'bad_request');
    if (gameState === null || gameState.status !== 'active') return sendError(reply, 'no_game');
    const seat = gameState.seats.find((candidate) => candidate.seat === body.seat);
    if (seat === undefined) return sendError(reply, 'bad_request');
    if (hub?.connectedSessionIds().has(seat.sessionId)) return sendError(reply, 'seat_connected');
    return appendEvent({ type: 'seat_released', seat: body.seat, at: makeEventTime() }, reply);
  }));

  app.post('/api/game/claim-seat', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    const body = request.body;
    if (!isBody(body) || !hasOnlyKeys(body, ['seat']) || !validSeat(body.seat)) return sendError(reply, 'bad_request');
    if (gameState === null || gameState.status !== 'active') return sendError(reply, 'no_game');
    if (gameState.seats.some((seat) => seat.sessionId === sessionId && !seat.released)) return sendError(reply, 'already_seated');
    const seat = gameState.seats.find((candidate) => candidate.seat === body.seat);
    if (seat === undefined || !seat.released) return sendError(reply, 'seat_not_released');
    const playerId = makePlayerId(gameState.seats.map((candidate) => candidate.playerId));
    return appendEvent({ type: 'seat_claimed', seat: body.seat, sessionId, playerId, at: makeEventTime() }, reply);
  }));

  app.post('/api/host/cancel', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    if (gameState === null || gameState.status !== 'active') return sendError(reply, 'no_game');
    return appendEvent({ type: 'game_cancelled', at: makeEventTime() }, reply);
  }));

  app.post('/api/game/back-to-lobby', async (request, reply) => enqueue(async () => {
    const sessionId = getSessionId(request, reply);
    if (!host.isHost(sessionId)) return sendError(reply, 'not_host');
    if (record === null || gameState === null) return sendError(reply, 'no_game');
    if (gameState.status === 'active') return sendError(reply, 'bad_request');
    await store.archive(record.gameId);
    const players = gameState.seats.map(({ seat, playerId, sessionId: playerSessionId, name }) => ({
      seat,
      playerId,
      sessionId: playerSessionId,
      name,
    }));
    lobby.returnToLobby(players, hub?.connectedSessionIds() ?? new Set<string>());
    record = null;
    gameState = null;
    kickNotices.clear();
    publish();
    return sendSuccess(reply);
  }));

  app.get<{ Params: { '*': string } }>('/*', async (request, reply) => {
    const filePath = resolve(CLIENT_DIRECTORY, request.params['*']);
    if (!filePath.startsWith(`${CLIENT_DIRECTORY}${sep}`)) return reply.code(404).send();
    const file = await readClientFile(filePath);
    if (file === null) return reply.code(404).send();
    const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
    return reply.type(contentType).send(file);
  });

  return app;
}

export function parsePort(value: string | undefined): number {
  if (value === undefined) return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65_535) throw new RangeError('PORT must be an integer from 1 to 65535.');
  return port;
}

export function parseBindHost(value: string | undefined): string {
  if (value === undefined) return LOOPBACK_HOST;
  const host = value.trim();
  if (!isIPv4(host) || host === '0.0.0.0') {
    throw new RangeError('CEKI_BIND_HOST must be a specific IPv4 address, not a wildcard.');
  }
  return host;
}
