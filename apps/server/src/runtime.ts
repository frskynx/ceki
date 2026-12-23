import { randomInt, randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { buildDeck, DEFAULT_RULES, ROOM_CODE_LENGTH, type CardId, type RandomIndex } from '@ceki/engine';
import type { JsonWebKey } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { ServerResponse } from 'node:http';
import { AuthService } from './auth.js';
import type { Clock, ScheduledTask } from './clock.js';
import { systemClock } from './clock.js';
import { RateLimiter } from './rate-limit.js';
import { Store, type RoomSeatRow } from './store.js';

const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export interface AppOptions {
  dataDir?: string;
  logger?: boolean;
  googleClientId?: string;
  googleJwks?: readonly JsonWebKey[];
  fetcher?: typeof fetch;
  clock?: Clock;
  randomIndex?: RandomIndex;
  roomCodeFactory?: () => string;
  takeoverCodeFactory?: () => string;
  deckFactory?: () => CardId[];
}

export interface SseConnection {
  tokenHash: string;
  userId: string;
  response: ServerResponse;
  heartbeat: ScheduledTask;
  closed: boolean;
}

export interface Runtime {
  app: FastifyInstance;
  store: Store;
  auth: AuthService;
  clock: Clock;
  rates: RateLimiter;
  connections: Map<string, Set<SseConnection>>;
  roomTasks: Map<string, ScheduledTask>;
  roomQueues: Map<string, Promise<void>>;
  takeoverCodes: Map<string, string>;
  randomIndex: RandomIndex;
  roomCodeFactory: () => string;
  takeoverCodeFactory: () => string;
  deckFactory: () => CardId[];
  closed: boolean;
}

export function secureIndex(maxExclusive: number): number {
  return randomInt(maxExclusive);
}

function secureCode(length: number): string {
  let result = '';
  for (let index = 0; index < length; index += 1) {
    result += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return result;
}

export function shuffledDeck(): CardId[] {
  const deck = buildDeck();
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [deck[index], deck[swapIndex]] = [deck[swapIndex]!, deck[index]!];
  }
  return deck;
}

export async function createRuntime(app: FastifyInstance, options: AppOptions): Promise<Runtime> {
  const dataDir = options.dataDir ?? process.env.DATA_DIR ?? '/var/lib/ceki';
  const store = await Store.open(dataDir);
  const clock = options.clock ?? systemClock;
  const runtime: Runtime = {
    app,
    store,
    auth: new AuthService({
      db: store.db,
      clock,
      ...(options.googleClientId === undefined ? {} : { googleClientId: options.googleClientId }),
      ...(options.googleJwks === undefined ? {} : { googleJwks: options.googleJwks }),
      ...(options.fetcher === undefined ? {} : { fetcher: options.fetcher }),
    }),
    clock,
    rates: new RateLimiter(),
    connections: new Map(),
    roomTasks: new Map(),
    roomQueues: new Map(),
    takeoverCodes: new Map(),
    randomIndex: options.randomIndex ?? secureIndex,
    roomCodeFactory: options.roomCodeFactory ?? (() => secureCode(DEFAULT_RULES.roomCodeLength)),
    takeoverCodeFactory: options.takeoverCodeFactory ?? (() => secureCode(DEFAULT_RULES.takeoverCodeLength)),
    deckFactory: options.deckFactory ?? shuffledDeck,
    closed: false,
  };
  return runtime;
}

export function nowIso(runtime: Runtime): string {
  return new Date(runtime.clock.now()).toISOString();
}

export function gameId(): string {
  return randomUUID();
}

export function getSeatForSession(runtime: Runtime, tokenHash: string): { roomCode: string; seat: RoomSeatRow } | null {
  const active = runtime.store.db.prepare(`
    SELECT rs.room_code FROM room_seats rs JOIN rooms r ON r.code = rs.room_code
    WHERE rs.session_hash = ? AND r.status IN ('waiting','countdown','playing','results')
    ORDER BY r.created_at DESC LIMIT 1
  `).get(tokenHash);
  const closed = active === undefined
    ? runtime.store.db.prepare(`
        SELECT rs.room_code FROM room_seats rs JOIN rooms r ON r.code = rs.room_code
        WHERE rs.session_hash = ? AND r.status IN ('closed','burned')
        ORDER BY r.updated_at DESC LIMIT 1
      `).get(tokenHash)
    : undefined;
  const row = active ?? closed;
  if (row === undefined || typeof row.room_code !== 'string') return null;
  const roomCode = row.room_code;
  const seat = runtime.store.seats(roomCode).find((candidate) => candidate.sessionHash === tokenHash);
  return seat === undefined ? null : { roomCode, seat };
}

export function isConnected(runtime: Runtime, tokenHash: string): boolean {
  return (runtime.connections.get(tokenHash)?.size ?? 0) > 0;
}

export function activeConnectionCount(runtime: Runtime, roomCode: string): number {
  return runtime.store.seats(roomCode).reduce((count, seat) => count + (runtime.connections.get(seat.sessionHash)?.size ?? 0), 0);
}

export function serializeRoom<T>(runtime: Runtime, roomCode: string, operation: () => Promise<T> | T): Promise<T> {
  const previous = runtime.roomQueues.get(roomCode) ?? Promise.resolve();
  const current = previous.then(operation);
  runtime.roomQueues.set(roomCode, current.then(() => undefined, () => undefined));
  return current;
}

export function clearRoomTask(runtime: Runtime, roomCode: string): void {
  runtime.roomTasks.get(roomCode)?.cancel();
  runtime.roomTasks.delete(roomCode);
}

export function closeRuntime(runtime: Runtime): void {
  runtime.closed = true;
  for (const task of runtime.roomTasks.values()) task.cancel();
  runtime.roomTasks.clear();
  for (const connections of runtime.connections.values()) {
    for (const connection of connections) {
      connection.heartbeat.cancel();
      connection.closed = true;
      connection.response.end();
    }
  }
  runtime.connections.clear();
  runtime.takeoverCodes.clear();
  runtime.store.close();
}

export function resolveDataFile(runtime: Runtime): string {
  return join(runtime.store.dataDir, 'ceki.sqlite3');
}

export function roomCodeLooksValid(code: string): boolean {
  return code.length === ROOM_CODE_LENGTH && /^[A-Z0-9]+$/.test(code);
}
