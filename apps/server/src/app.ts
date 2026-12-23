import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import { parseCard, type CardId, type PlayerAction } from '@ceki/engine';

import { AuthError, type AuthSession } from './auth.js';

import { HttpError } from './http-error.js';
import { HistoryService } from './history.js';
import { LobbyService } from './lobby.js';

import {
  ACTION_RATE_LIMIT,
  AUTH_RATE_LIMIT,
  BODY_LIMIT_BYTES,
  RATE_LIMIT_WINDOW_MS,
  ROOM_RATE_LIMIT,
  SSE_RATE_LIMIT,
} from './server-constants.js';
import { RoomService } from './room-service.js';
import { createRuntime, serializeRoom, type AppOptions, closeRuntime } from './runtime.js';
import { SseManager } from './sse.js';
import { TakeoverService } from './takeover.js';
import { TimerService } from './timer.js';
import { GameService } from './game-service.js';

const guestBodySchema = {
  type: 'object', additionalProperties: false,
  properties: { name: { type: 'string' } },
} as const;
const googleBodySchema = {
  type: 'object', additionalProperties: false, required: ['idToken'],
  properties: { idToken: { type: 'string', minLength: 1 } },
} as const;
const profileBodySchema = {
  type: 'object', additionalProperties: false, required: ['displayName'],
  properties: { displayName: { type: 'string' } },
} as const;
const createRoomBodySchema = {
  type: 'object', additionalProperties: false,
  properties: { name: { type: 'string' } },
} as const;
const joinRoomBodySchema = {
  type: 'object', additionalProperties: false, required: ['code'],
  properties: { code: { type: 'string' }, name: { type: 'string' } },
} as const;
const readyBodySchema = {
  type: 'object', additionalProperties: false, required: ['ready'],
  properties: { ready: { type: 'boolean' } },
} as const;
const takeoverBodySchema = {
  type: 'object', additionalProperties: false, required: ['code'],
  properties: { code: { type: 'string', minLength: 4, maxLength: 4, pattern: '^[A-Z0-9]{4}$' } },
} as const;
const gameActionBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['type'],
  properties: {
    type: { enum: ['draw_deck', 'draw_discard', 'table_set', 'discard', 'lay_down'] },
    target: { type: 'string' },
    jago: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'string' } },
    groups: { type: 'array', items: { type: 'array', items: { type: 'string' } } },
    card: { type: 'string' },
    group: { type: 'array', minItems: 3, items: { type: 'string' } },
  },
  oneOf: [
    { required: ['type'], properties: { type: { const: 'draw_deck' } } },
    { required: ['type', 'target', 'jago'], properties: { type: { const: 'draw_discard' } } },
    { required: ['type', 'groups'], properties: { type: { const: 'table_set' } } },
    { required: ['type', 'card'], properties: { type: { const: 'discard' } } },
    { required: ['type', 'group'], properties: { type: { const: 'lay_down' } } },
  ],
} as const;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cardFrom(input: unknown): CardId {
  if (typeof input !== 'string') throw new HttpError('invalid_card', 400);
  const result = parseCard(input);
  if (!result.ok) throw new HttpError('invalid_card', 400);
  return result.card;
}

function cardGroupFrom(input: unknown): CardId[] {
  if (!Array.isArray(input)) throw new HttpError('bad_request', 400);
  return input.map(cardFrom);
}

function playerActionFrom(input: unknown): PlayerAction {
  if (!isObject(input) || typeof input.type !== 'string') throw new HttpError('bad_request', 400);
  switch (input.type) {
    case 'draw_deck':
      return { type: 'draw_deck' };
    case 'draw_discard': {
      if (!Array.isArray(input.jago) || input.jago.length !== 2) throw new HttpError('jago_required', 400);
      return { type: 'draw_discard', target: cardFrom(input.target), jago: [cardFrom(input.jago[0]), cardFrom(input.jago[1])] };
    }
    case 'table_set':
      if (!Array.isArray(input.groups)) throw new HttpError('bad_request', 400);
      return { type: 'table_set', groups: input.groups.map(cardGroupFrom) };
    case 'discard':
      return { type: 'discard', card: cardFrom(input.card) };
    case 'lay_down':
      return { type: 'lay_down', group: cardGroupFrom(input.group) };
    default:
      throw new HttpError('bad_request', 400);
  }
}

function rateLimit(runtime: Awaited<ReturnType<typeof createRuntime>>, key: string, limit: number): void {
  if (!runtime.rates.consume(key, limit, RATE_LIMIT_WINDOW_MS, runtime.clock.now())) {
    throw new HttpError('rate_limited', 429);
  }
}

function authenticate(runtime: Awaited<ReturnType<typeof createRuntime>>, request: FastifyRequest): AuthSession {
  return runtime.auth.authenticate(request.headers.authorization);
}

function statusForAuthError(error: AuthError): number {
  return error.code === 'invalid_name' || error.code === 'name_taken' ? 400 : 401;
}

export async function createApp(options: AppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? false,
    bodyLimit: BODY_LIMIT_BYTES,
  });
  const runtime = await createRuntime(app, options);
  const sse = new SseManager(runtime);
  const timer = new TimerService(runtime);
  const game = new GameService(runtime, sse);
  const lobby = new LobbyService(runtime, sse, timer);
  const rooms = new RoomService(runtime, sse, timer, lobby);
  const takeover = new TakeoverService(runtime, sse, timer);
  const history = new HistoryService(runtime.store);

  game.setRoomScheduler((roomCode) => timer.scheduleRoom(roomCode));
  timer.setCallbacks({
    startMatch: (roomCode) => game.startFirstMatch(roomCode),
    startNextMatch: (roomCode) => game.startNextMatch(roomCode),
    timeout: (roomCode) => game.timeout(roomCode),
    botTurn: (roomCode) => game.botTurn(roomCode),
    broadcast: () => sse.broadcastAll(),
  });
  sse.setPresenceChangeHandler((roomCode) => serializeRoom(runtime, roomCode, () => {
    lobby.reconcile(roomCode);
    timer.scheduleRoom(roomCode);
    sse.broadcastAll();
  }));

  app.addHook('onSend', async (_request, reply, payload) => {
    reply.header('cache-control', 'no-store');
    return payload;
  });
  app.addHook('onClose', async () => {
    sse.shutdown();
    closeRuntime(runtime);
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) {
      reply.code(error.statusCode).send({ error: { code: error.code } });
      return;
    }
    if (error instanceof AuthError) {
      reply.code(statusForAuthError(error)).send({ error: { code: error.code } });
      return;
    }
    const details = typeof error === 'object' && error !== null
      ? error as { statusCode?: unknown; validation?: unknown }
      : {};
    if (details.validation !== undefined || details.statusCode === 400) {
      reply.code(400).send({ error: { code: 'bad_request' } });
      return;
    }
    request.log.error({ err: error }, 'Unhandled server request error');
    reply.code(500).send({ error: { code: 'bad_request' } });
  });
  app.setNotFoundHandler((_request, reply) => {
    reply.code(404).send({ error: { code: 'bad_request' } });
  });

  app.get('/api/health', async (_request, reply) => {
    try {
      const result = runtime.store.db.prepare('SELECT 1 AS healthy').get();
      if (result === undefined || result.healthy !== 1) throw new Error('Database health query failed.');
      return reply.send({ ok: true });
    } catch (error) {
      app.log.error({ err: error }, 'Health check failed');
      return reply.code(503).send({ error: { code: 'bad_request' } });
    }
  });

  app.post('/api/auth/google', { schema: { body: googleBodySchema } }, async (request) => {
    rateLimit(runtime, `auth:${request.ip}`, AUTH_RATE_LIMIT);
    const body = request.body as { idToken: string };
    const result = await runtime.auth.loginGoogle(body.idToken);
    return { ok: true, ...result };
  });
  app.post('/api/auth/guest', { schema: { body: guestBodySchema } }, async (request) => {
    rateLimit(runtime, `auth:${request.ip}`, AUTH_RATE_LIMIT);
    const body = request.body as { name?: string };
    return { ok: true, ...runtime.auth.createGuest(body.name) };
  });
  app.get('/api/auth/me', async (request) => {
    const session = authenticate(runtime, request);
    return { ok: true, user: session.user };
  });
  app.patch('/api/auth/me', { schema: { body: profileBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    const body = request.body as { displayName: string };
    const user = runtime.auth.updateDisplayName(session.user.id, body.displayName);
    return { ok: true, user };
  });
  app.post('/api/auth/logout', async (request) => {
    const session = authenticate(runtime, request);
    runtime.auth.logout(session.tokenHash);
    sse.closeSession(session.tokenHash);
    return { ok: true };
  });

  app.post('/api/rooms/create', { schema: { body: createRoomBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    rateLimit(runtime, `room:${session.tokenHash}`, ROOM_RATE_LIMIT);
    const body = request.body as { name?: string };
    return { ok: true, ...rooms.create(session.tokenHash, session.user, body.name) };
  });
  app.post('/api/rooms/join', { schema: { body: joinRoomBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    rateLimit(runtime, `room:${session.tokenHash}`, ROOM_RATE_LIMIT);
    const body = request.body as { code: string; name?: string };
    return { ok: true, ...rooms.join(session.tokenHash, session.user, body.code, body.name) };
  });
  app.post('/api/rooms/leave', async (request) => {
    const session = authenticate(runtime, request);
    rooms.leave(session.tokenHash, session.user.id);
    return { ok: true };
  });
  app.post('/api/rooms/ready', { schema: { body: readyBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    const body = request.body as { ready: boolean };
    rooms.ready(session.tokenHash, session.user.id, body.ready);
    return { ok: true };
  });

  app.post('/api/game/action', { schema: { body: gameActionBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    rateLimit(runtime, `action:${session.tokenHash}`, ACTION_RATE_LIMIT);
    game.action(session.tokenHash, session.user.id, playerActionFrom(request.body));
    return { ok: true };
  });
  app.post('/api/game/takeover', { schema: { body: takeoverBodySchema } }, async (request) => {
    const session = authenticate(runtime, request);
    const body = request.body as { code: string };
    takeover.take(session.tokenHash, session.user.id, body.code);
    return { ok: true };
  });
  app.post('/api/game/ready-next', async (request) => {
    const session = authenticate(runtime, request);
    rooms.readyNext(session.tokenHash, session.user.id);
    return { ok: true };
  });

  app.get('/api/history', async (request) => {
    const session = authenticate(runtime, request);
    const query = isObject(request.query) ? request.query : {};
    const page = history.parsePage(query.cursor, query.limit);
    return { ok: true, ...history.list(session.user.id, page.cursor, page.limit) };
  });
  app.get('/api/history/:gameId', async (request) => {
    const session = authenticate(runtime, request);
    const params = request.params as { gameId?: unknown };
    if (typeof params.gameId !== 'string') throw new HttpError('history_not_found', 404);
    return { ok: true, game: history.detail(session.user.id, params.gameId) };
  });

  app.get('/api/events', async (request, reply) => {
    const session = authenticate(runtime, request);
    rateLimit(runtime, `sse:${session.tokenHash}`, SSE_RATE_LIMIT);
    rateLimit(runtime, `sse-ip:${request.ip}`, SSE_RATE_LIMIT);
    await sse.open(request, reply, session);
    return reply;
  });

  try {
    await timer.recover();
  } catch (error) {
    sse.shutdown();
    closeRuntime(runtime);
    await app.close();
    throw error;
  }
  return app;
}

export type { AppOptions };

