import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TextDecoder } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import type { JsonWebKey } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, it } from 'vitest';
import explosionFixture from '../../../fixtures/matches/03-explosion.json' with { type: 'json' };
import deckEmptyFixture from '../../../fixtures/matches/04-deck-empty.json' with { type: 'json' };
import lockingFixture from '../../../fixtures/matches/05-locking.json' with { type: 'json' };
import {
  applyGameEvent,
  buildDeck,
  createInitialGameState,
  createPlayerEvent,
  nextStarterSeat,
  parseCard,
  reduceGame,
  type CardId,
  type GameEvent,
  type GamePlayer,
  type GameRecord,
  type PlayerAction,
} from '@ceki/engine';
import type { ServerView } from '@ceki/shared';
import type { Clock, ScheduledTask } from './clock.js';
import { createApp, type AppOptions } from './app.js';
import { Store } from './store.js';

const baseTime = Date.parse('2026-12-23T00:00:00.000Z');
const apps = new Map<FastifyInstance, { dataDir: string; closed: boolean }>();
const origins = new WeakMap<FastifyInstance, string>();
const streams: SseClient[] = [];

interface Task {
  id: number;
  dueAt: number;
  interval: number | null;
  callback: () => void;
  active: boolean;
}

class ManualClock implements Clock {
  private currentTime: number;
  private nextId = 1;
  private readonly tasks = new Map<number, Task>();

  constructor(startAt = baseTime) {
    this.currentTime = startAt;
  }

  now(): number {
    return this.currentTime;
  }

  schedule(callback: () => void, delayMs: number): ScheduledTask {
    return this.add(callback, delayMs, null);
  }

  repeat(callback: () => void, intervalMs: number): ScheduledTask {
    return this.add(callback, intervalMs, intervalMs);
  }

  async advance(milliseconds: number): Promise<void> {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) throw new Error('Clock cannot move backwards.');
    const target = this.currentTime + milliseconds;
    let executed = 0;
    while (true) {
      const next = [...this.tasks.values()]
        .filter((task) => task.active && task.dueAt <= target)
        .sort((left, right) => left.dueAt - right.dueAt || left.id - right.id)[0];
      if (next === undefined) break;
      if (++executed > 10_000) throw new Error('Manual clock exceeded its task safety limit.');
      this.currentTime = next.dueAt;
      if (next.interval === null) {
        next.active = false;
        this.tasks.delete(next.id);
      } else {
        next.dueAt += next.interval;
      }
      next.callback();
      await flushEvents();
    }
    this.currentTime = target;
    await flushEvents();
  }

  private add(callback: () => void, delayMs: number, interval: number | null): ScheduledTask {
    const id = this.nextId++;
    const task: Task = {
      id,
      dueAt: this.currentTime + Math.max(0, delayMs),
      interval,
      callback,
      active: true,
    };
    this.tasks.set(id, task);
    return {
      cancel: () => {
        task.active = false;
        this.tasks.delete(id);
      },
    };
  }
}

interface Session {
  token: string;
  user: { id: string; kind: 'google' | 'guest'; guestId: string | null; displayName: string };
}

interface SseFrame {
  id: number | null;
  view: ServerView | null;
}

interface SseClient {
  abort: AbortController;
  reader: ReadableStreamDefaultReader<Uint8Array>;
  decoder: TextDecoder;
  buffer: string;
}

async function flushEvents(): Promise<void> {
  for (let index = 0; index < 3; index += 1) {
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
}

async function openTempApp(options: AppOptions = {}): Promise<{ app: FastifyInstance; dataDir: string }> {
  const dataDir = await mkdtemp(join(tmpdir(), 'ceki-m9-integration-'));
  return { app: await openAppAt(dataDir, options), dataDir };
}

async function openAppAt(dataDir: string, options: AppOptions = {}): Promise<FastifyInstance> {
  const app = await createApp({ ...options, dataDir });
  apps.set(app, { dataDir, closed: false });
  return app;
}

async function closeApp(app: FastifyInstance): Promise<void> {
  const resource = apps.get(app);
  if (resource === undefined || resource.closed) return;
  await app.close();
  resource.closed = true;
}

afterEach(async () => {
  for (const stream of streams.splice(0)) {
    stream.abort.abort();
    await stream.reader.cancel().catch(() => undefined);
  }
  await flushEvents();

  const dataDirs = new Set<string>();
  for (const [app, resource] of apps) {
    dataDirs.add(resource.dataDir);
    if (!resource.closed) {
      await app.close().catch(() => undefined);
      resource.closed = true;
    }
  }
  apps.clear();
  await Promise.all([...dataDirs].map((dataDir) => rm(dataDir, { recursive: true, force: true })));
});

function authHeaders(session: Session): Record<string, string> {
  return { authorization: `Bearer ${session.token}` };
}

async function createGuest(app: FastifyInstance, displayName: string): Promise<Session> {
  const response = await app.inject({ method: 'POST', url: '/api/auth/guest', payload: { name: displayName } });
  assert.equal(response.statusCode, 200, response.body);
  const body = response.json<{ token: string; user: Session['user'] }>();
  return { token: body.token, user: body.user };
}

async function createRoom(app: FastifyInstance, session: Session): Promise<string> {
  const response = await app.inject({ method: 'POST', url: '/api/rooms/create', headers: authHeaders(session), payload: {} });
  assert.equal(response.statusCode, 200, response.body);
  return response.json<{ roomCode: string }>().roomCode;
}

async function joinRoom(app: FastifyInstance, session: Session, code: string): Promise<void> {
  const response = await app.inject({
    method: 'POST', url: '/api/rooms/join', headers: authHeaders(session), payload: { code },
  });
  assert.equal(response.statusCode, 200, response.body);
}

async function connectSse(app: FastifyInstance, session: Session): Promise<SseClient> {
  let origin = origins.get(app);
  if (origin === undefined) {
    origin = new URL(await app.listen({ host: '127.0.0.1', port: 0 })).origin;
    origins.set(app, origin);
  }
  const abort = new AbortController();
  const response = await fetch(`${origin}/api/events`, { headers: authHeaders(session), signal: abort.signal });
  assert.equal(response.status, 200);
  assert.ok(response.body);
  const client: SseClient = { abort, reader: response.body.getReader(), decoder: new TextDecoder(), buffer: '' };
  streams.push(client);
  return client;
}

async function nextFrame(client: SseClient): Promise<SseFrame> {
  while (true) {
    const boundary = client.buffer.indexOf('\n\n');
    if (boundary >= 0) {
      const raw = client.buffer.slice(0, boundary);
      client.buffer = client.buffer.slice(boundary + 2);
      const idLine = raw.split('\n').find((line) => line.startsWith('id: '));
      const dataLine = raw.split('\n').find((line) => line.startsWith('data: '));
      const parsedId = idLine === undefined ? null : Number(idLine.slice(4));
      const id = parsedId !== null && Number.isSafeInteger(parsedId) ? parsedId : null;
      const view = dataLine === undefined ? null : JSON.parse(dataLine.slice(6)) as ServerView;
      return { id, view };
    }
    const result = await client.reader.read();
    if (result.done) throw new Error('SSE connection ended before the expected event.');
    client.buffer += client.decoder.decode(result.value, { stream: true });
  }
}

async function nextState(
  client: SseClient,
  predicate: (view: ServerView) => boolean,
  maxFrames = 100,
): Promise<{ id: number | null; view: ServerView }> {
  for (let index = 0; index < maxFrames; index += 1) {
    const frame = await nextFrame(client);
    if (frame.view !== null && predicate(frame.view)) return { id: frame.id, view: frame.view };
  }
  throw new Error('Expected SSE state was not received.');
}

function gameView(view: ServerView): NonNullable<ServerView['game']> {
  if (view.game === null) throw new Error('Expected a game view.');
  return view.game;
}

function roomPhase(view: ServerView, phase: ServerView['phase']): boolean {
  return view.phase === phase;
}

async function ready(app: FastifyInstance, session: Session, value = true): Promise<void> {
  const response = await app.inject({
    method: 'POST', url: '/api/rooms/ready', headers: authHeaders(session), payload: { ready: value },
  });
  assert.equal(response.statusCode, 200, response.body);
}

async function startRoom(
  app: FastifyInstance,
  clock: ManualClock,
  count = 3,
): Promise<{ code: string; sessions: Session[]; clients: SseClient[]; startViews: ServerView[] }> {
  const sessions: Session[] = [];
  for (let index = 0; index < count; index += 1) sessions.push(await createGuest(app, `Pemain ${index + 1}`));
  const code = await createRoom(app, sessions[0]!);
  for (const session of sessions.slice(1)) await joinRoom(app, session, code);
  const clients: SseClient[] = [];
  for (const session of sessions) {
    const client = await connectSse(app, session);
    clients.push(client);
    await nextState(client, (view) => view.phase === 'waiting');
  }
  for (const session of sessions) await ready(app, session);
  await clock.advance(5_000);
  const startViews: ServerView[] = [];
  for (const client of clients) {
    startViews.push((await nextState(client, (view) => view.phase === 'playing')).view);
  }
  return { code, sessions, clients, startViews };
}

function card(text: string): CardId {
  const parsed = parseCard(text);
  if (!parsed.ok) throw new Error(`Invalid card in integration fixture: ${text}`);
  return parsed.card;
}

function orderedDeck(opening: readonly string[], top: readonly string[] = []): CardId[] {
  const openingCards = opening.map(card);
  const topCards = top.map(card);
  const used = new Set([...openingCards, ...topCards]);
  if (used.size !== openingCards.length + topCards.length) throw new Error('Integration deck fixture contains duplicates.');
  const remainder = buildDeck().filter((candidate) => !used.has(candidate));
  return [...openingCards, ...remainder.slice(0, 27 - openingCards.length), ...topCards, ...remainder.slice(27 - openingCards.length)];
}

function prefixedDeck(prefix: readonly string[]): CardId[] {
  const cards = prefix.map(card);
  const used = new Set(cards);
  if (used.size !== cards.length) throw new Error('Integration deck prefix contains duplicates.');
  return [...cards, ...buildDeck().filter((candidate) => !used.has(candidate))];
}

async function sendAction(app: FastifyInstance, session: Session, payload: PlayerAction): Promise<void> {
  const response = await app.inject({
    method: 'POST', url: '/api/game/action', headers: authHeaders(session), payload,
  });
  assert.equal(response.statusCode, 200, response.body);
}

function historyDeck(): CardId[] {
  const opening = ['2s', '3s', '4s', '10h', '10d', '10c', 'Qh', 'Qd', 'Qc'].map(card);
  const highCards = ['As', 'Ah', 'Ad', 'Ac'].map(card);
  const used = new Set([...opening, ...highCards]);
  const remaining = buildDeck().filter((candidate) => !used.has(candidate));
  return [...opening, ...remaining.slice(0, 18), ...highCards, ...remaining.slice(18)];
}

function finishedHistoryRecord(players: readonly GamePlayer[]): GameRecord {
  const initial = createInitialGameState(players);
  if (!initial.ok) throw new Error(`Could not create history fixture: ${initial.error}`);
  let state = initial.value;
  const events: GameEvent[] = [];
  let eventTime = baseTime;

  const append = (event: GameEvent): void => {
    const next = applyGameEvent(state, event);
    if (!next.ok) throw new Error(`Invalid history fixture event ${event.type}: ${next.error}`);
    events.push(event);
    state = next.value;
  };
  const act = (seat: number, action: PlayerAction): void => {
    const created = createPlayerEvent(state, seat, action, new Date(eventTime++).toISOString());
    if (!created.ok) throw new Error(`Invalid history fixture action ${action.type}: ${created.error}`);
    append(created.value);
  };

  for (let matchIndex = 1; state.status === 'active' && matchIndex <= 100; matchIndex += 1) {
    const starterSeat = state.currentMatch === null ? 0 : nextStarterSeat(state);
    append({
      type: 'match_started', matchIndex, starterSeat, deck: historyDeck(),
      at: new Date(eventTime++).toISOString(),
    });
    act(0, { type: 'lay_down', group: ['2s', '3s', '4s'].map(card) });
    act(0, { type: 'lay_down', group: ['10h', '10d', '10c'].map(card) });
    act(0, { type: 'lay_down', group: ['Qh', 'Qd', 'Qc'].map(card) });

    while (state.currentMatch?.turn.seat !== 0) {
      const currentSeat = state.currentMatch?.turn.seat;
      if (currentSeat === undefined) throw new Error('History fixture lost the active turn.');
      act(currentSeat, { type: 'draw_deck' });
      const hand = state.currentMatch?.hands[currentSeat] ?? [];
      const discardCard = [...hand].reverse().find((candidate) => {
        const created = createPlayerEvent(state, currentSeat, { type: 'discard', card: candidate }, new Date(eventTime).toISOString());
        if (!created.ok) return false;
        const result = applyGameEvent(state, created.value);
        return result.ok && result.value.currentMatch?.status === 'running';
      });
      if (discardCard === undefined) throw new Error('History fixture could not find a safe discard.');
      act(currentSeat, { type: 'discard', card: discardCard });
    }

    act(0, { type: 'draw_deck' });
    const finisher = state.currentMatch?.hands[0]?.at(-1);
    if (finisher === undefined) throw new Error('History fixture did not draw a finisher.');
    act(0, { type: 'discard', card: finisher });
  }

  const record: GameRecord = {
    schemaVersion: 1,
    gameId: 'd0000000-0000-4000-8000-000000000009',
    createdAt: new Date(baseTime).toISOString(),
    players: players.map((player) => ({ ...player })),
    events,
  };
  const replay = reduceGame(record);
  if (!replay.ok || replay.value.status !== 'finished' || replay.value.winnerSeat === null) {
    throw new Error(`History fixture is not a valid winner game: ${replay.ok ? replay.value.status : replay.error}`);
  }
  return record;
}

function seedHistoryDatabase(dataDir: string, record: GameRecord): void {
  const db = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
  try {
    db.exec('PRAGMA foreign_keys = ON; BEGIN IMMEDIATE;');
    db.prepare(`
      INSERT INTO rooms(code,status,active_game_id,countdown_ends_at,turn_deadline_at,created_at,updated_at)
      VALUES('HIST','closed',NULL,NULL,NULL,?,?)
    `).run(record.createdAt, record.createdAt);
    const endedAt = record.events.at(-1)?.at ?? record.createdAt;
    db.prepare(`
      INSERT INTO games(id,room_code,status,schema_version,created_at,ended_at,event_count)
      VALUES(?,'HIST','finished',1,?,?,?)
    `).run(record.gameId, record.createdAt, endedAt, record.events.length);
    const insertPlayer = db.prepare('INSERT INTO game_players(game_id,seat,user_id,display_name) VALUES(?,?,?,?)');
    for (const player of record.players) insertPlayer.run(record.gameId, player.seat, player.playerId, player.name);
    const insertEvent = db.prepare('INSERT INTO game_events(game_id,seq,at,type,event_json) VALUES(?,?,?,?,?)');
    record.events.forEach((event, index) => insertEvent.run(record.gameId, index + 1, event.at, event.type, JSON.stringify(event)));
    db.exec('COMMIT;');
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK;');
    throw error;
  } finally {
    db.close();
  }
}

function signedGoogleToken(privateKey: ReturnType<typeof generateKeyPairSync>['privateKey'], claims: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'm9-local-test-key', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const input = `${header}.${payload}`;
  return `${input}.${sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url')}`;
}

async function createGoogleSession(app: FastifyInstance, privateKey: ReturnType<typeof generateKeyPairSync>['privateKey']): Promise<Session> {
  const token = signedGoogleToken(privateKey, {
    sub: 'm9-history-google-subject',
    aud: 'ceki-m9-test-client',
    iss: 'https://accounts.google.com',
    exp: Math.floor(Date.now() / 1000) + 3600,
    email: 'history@example.invalid',
    email_verified: true,
    name: 'Pemain Google',
  });
  const response = await app.inject({ method: 'POST', url: '/api/auth/google', payload: { idToken: token } });
  assert.equal(response.statusCode, 200, response.body);
  const body = response.json<{ token: string; user: Session['user'] }>();
  return { token: body.token, user: body.user };
}

describe('M9 server integration', () => {
  it('enforces a single hostless room and pauses/restarts the server countdown around the fourth player and disconnects', async () => {
    const clock = new ManualClock();
    const { app } = await openTempApp({ clock, roomCodeFactory: () => 'A1B2' });
    const sessions = await Promise.all(Array.from({ length: 5 }, (_, index) => createGuest(app, `Pemain ${index + 1}`)));
    const code = await createRoom(app, sessions[0]!);
    assert.match(code, /^[A-Z0-9]{4}$/);

    const competingRoom = await app.inject({ method: 'POST', url: '/api/rooms/create', headers: authHeaders(sessions[4]!), payload: {} });
    assert.equal(competingRoom.statusCode, 409);
    assert.equal(competingRoom.json<{ error: { code: string } }>().error.code, 'room_exists');

    await joinRoom(app, sessions[1]!, code);
    await joinRoom(app, sessions[2]!, code);
    const clients = await Promise.all(sessions.slice(0, 3).map((session) => connectSse(app, session)));
    for (const client of clients) await nextState(client, (view) => roomPhase(view, 'waiting'));
    for (const session of sessions.slice(0, 3)) await ready(app, session);
    const firstCountdown = await nextState(clients[0]!, (view) => roomPhase(view, 'countdown'));
    assert.equal(Date.parse(firstCountdown.view.countdownEndsAt ?? ''), clock.now() + 5_000);

    const invalidCode = await app.inject({ method: 'POST', url: '/api/rooms/join', headers: authHeaders(sessions[3]!), payload: { code: 'bad' } });
    assert.equal(invalidCode.json<{ error: { code: string } }>().error.code, 'invalid_room_code');
    const missingRoom = await app.inject({ method: 'POST', url: '/api/rooms/join', headers: authHeaders(sessions[3]!), payload: { code: 'ZZZZ' } });
    assert.equal(missingRoom.json<{ error: { code: string } }>().error.code, 'room_not_found');

    await joinRoom(app, sessions[3]!, code);
    const full = await app.inject({ method: 'POST', url: '/api/rooms/join', headers: authHeaders(sessions[4]!), payload: { code } });
    assert.equal(full.statusCode, 409);
    assert.equal(full.json<{ error: { code: string } }>().error.code, 'room_full');
    const fourthClient = await connectSse(app, sessions[3]!);
    await nextState(fourthClient, (view) => roomPhase(view, 'waiting'));
    await ready(app, sessions[3]!);
    await nextState(clients[0]!, (view) => roomPhase(view, 'countdown'));
    fourthClient.abort.abort();
    await flushEvents();
    await nextState(clients[0]!, (view) => roomPhase(view, 'waiting'));

    const reconnectedFourth = await connectSse(app, sessions[3]!);
    await nextState(reconnectedFourth, (view) => roomPhase(view, 'countdown'));
    await clock.advance(5_000);
    for (const client of [...clients, reconnectedFourth]) await nextState(client, (view) => roomPhase(view, 'playing'));

    const inProgress = await app.inject({ method: 'POST', url: '/api/rooms/join', headers: authHeaders(sessions[4]!), payload: { code } });
    assert.equal(inProgress.statusCode, 409);
    assert.equal(inProgress.json<{ error: { code: string } }>().error.code, 'game_in_progress');
  });

  it('waits for every ready-next player, then gives a disconnected ready seat to the bot after its turn expires', async () => {
    const clock = new ManualClock();
    const { app, dataDir } = await openTempApp({
      clock,
      roomCodeFactory: () => 'N3XT',
      deckFactory: historyDeck,
      randomIndex: () => 0,
    });
    const { code, sessions, clients } = await startRoom(app, clock, 3);

    for (const group of [['2s', '3s', '4s'], ['10h', '10d', '10c'], ['Qh', 'Qd', 'Qc']]) {
      const response = await app.inject({
        method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!),
        payload: { type: 'lay_down', group },
      });
      assert.equal(response.statusCode, 200, response.body);
    }
    const draw = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'draw_deck' },
    });
    assert.equal(draw.statusCode, 200, draw.body);
    const arranged = await nextState(clients[0]!, (view) => view.game?.match?.turn.phase === 'arrange');
    const finisher = gameView(arranged.view).players[0]?.hand?.[0];
    assert.ok(finisher);
    const discard = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'discard', card: finisher },
    });
    assert.equal(discard.statusCode, 200, discard.body);
    await nextState(clients[0]!, (view) => view.phase === 'results');

    for (const seat of [0, 1]) {
      const readyNext = await app.inject({
        method: 'POST', url: '/api/game/ready-next', headers: authHeaders(sessions[seat]!), payload: { ready: true },
      });
      assert.equal(readyNext.statusCode, 200, readyNext.body);
      await nextState(clients[2]!, (view) => view.phase === 'results' && view.seats[seat]?.readyNext === true);
    }
    const readyLast = await app.inject({
      method: 'POST', url: '/api/game/ready-next', headers: authHeaders(sessions[2]!), payload: { ready: true },
    });
    assert.equal(readyLast.statusCode, 200, readyLast.body);

    const db = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    try {
      const room = db.prepare('SELECT status, countdown_ends_at FROM rooms WHERE code = ?').get(code);
      assert.equal(room?.status, 'results');
      assert.equal(Date.parse(String(room?.countdown_ends_at)), clock.now() + 5_000);
    } finally {
      db.close();
    }
    const resultCountdown = await nextState(clients[1]!, (view) => view.phase === 'results' && view.countdownEndsAt !== null);
    assert.equal(Date.parse(resultCountdown.view.countdownEndsAt ?? ''), clock.now() + 5_000);

    const leave = await app.inject({ method: 'POST', url: '/api/rooms/leave', headers: authHeaders(sessions[0]!) });
    assert.equal(leave.statusCode, 200, leave.body);
    const eventsBeforeNext = eventCount(dataDir, code);
    await clock.advance(4_999);
    assert.equal(eventCount(dataDir, code), eventsBeforeNext);
    await clock.advance(1);
    const nextMatch = await nextState(
      clients[1]!,
      (view) => view.phase === 'playing' && view.game?.match?.matchIndex === 2,
    );
    assert.equal(nextMatch.view.seats[0]?.connected, false);
    assert.equal(nextMatch.view.seats[0]?.readyNext, false);

    const initialTurnSeat = nextMatch.view.game?.match?.turn.seat;
    if (initialTurnSeat === undefined) throw new Error('Next match has no active turn.');
    let turnSeat: number = initialTurnSeat;
    while (turnSeat !== 0) {
      const currentSeat: number = turnSeat;
      const drawOther = await app.inject({
        method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[currentSeat]!), payload: { type: 'draw_deck' },
      });
      assert.equal(drawOther.statusCode, 200, drawOther.body);
      const otherArrange = await nextState(
        clients[currentSeat]!,
        (view) => view.phase === 'playing' && view.game?.match?.turn.seat === currentSeat && view.game?.match?.turn.phase === 'arrange',
      );
      const otherDiscard = gameView(otherArrange.view).players[currentSeat]?.hand?.[0];
      assert.ok(otherDiscard);
      const discardOther = await app.inject({
        method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[currentSeat]!),
        payload: { type: 'discard', card: otherDiscard },
      });
      assert.equal(discardOther.statusCode, 200, discardOther.body);
      const nextTurn = await nextState(
        clients[1]!,
        (view) => view.phase === 'playing' && view.game?.match?.turn.seat !== currentSeat,
      );
      const nextSeat = nextTurn.view.game?.match?.turn.seat;
      if (nextSeat === undefined) throw new Error('Next match lost its active turn.');
      turnSeat = nextSeat;
    }

    await clock.advance(90_000);
    const botView = await nextState(clients[1]!, (view) => view.phase === 'playing' && view.seats[0]?.controller === 'bot');
    assert.equal(botView.view.seats[0]?.connected, false);
  });

  it('keeps one deadline across a turn, emits private SSE snapshots, and resolves timeout branches a and b once', async () => {
    const clock = new ManualClock();
    const opening = ['2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s'];
    const { app, dataDir } = await openTempApp({
      clock,
      roomCodeFactory: () => 'T1M3',
      deckFactory: () => orderedDeck(opening),
      randomIndex: () => 0,
    });
    const { code, sessions, clients, startViews } = await startRoom(app, clock, 3);
    const startView = startViews[0]!;
    assert.equal(startView.game?.match?.turn.phase, 'draw');
    const initialDeadline = startView.turnDeadlineAt;
    assert.ok(initialDeadline);

    const draw = await app.inject({ method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'draw_deck' } });
    assert.equal(draw.statusCode, 200, draw.body);
    const drawn0 = await nextState(clients[0]!, (view) => view.game?.match?.turn.phase === 'arrange');
    const drawn1 = await nextState(clients[1]!, (view) => view.game?.match?.turn.phase === 'arrange');
    assert.equal(drawn0.view.turnDeadlineAt, initialDeadline);
    assert.equal(drawn1.view.turnDeadlineAt, initialDeadline);
    assert.equal(Object.hasOwn(gameView(drawn1.view).players[0]!, 'hand'), false);
    assert.equal(Object.hasOwn(gameView(drawn1.view).match!.turn, 'draw'), false);

    const pending = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!),
      payload: { type: 'table_set', groups: [['2s', '3s', '4s']] },
    });
    assert.equal(pending.statusCode, 200, pending.body);
    const privateOwner = await nextState(clients[0]!, (view) => view.game?.players[0]?.pending !== undefined);
    const privateObserver = await nextState(clients[1]!, (view) => view.game?.match?.turn.phase === 'arrange');
    assert.equal(gameView(privateOwner.view).players[0]?.pending?.length, 1);
    assert.equal(Object.hasOwn(gameView(privateObserver.view).players[0]!, 'pending'), false);
    assert.equal(JSON.stringify(privateObserver.view).includes('sessionHash'), false);
    assert.equal(JSON.stringify(privateObserver.view).includes('token'), false);
    assert.equal(Object.hasOwn(privateObserver.view, 'takeoverChallenge'), false);
    assert.equal(privateOwner.id !== null && drawn0.id !== null ? privateOwner.id > drawn0.id : true, true);
    assert.equal(privateOwner.view.turnDeadlineAt, initialDeadline);

    const beforeTimeout = eventCount(dataDir, code);
    await clock.advance(90_000);
    const afterBranchB = await nextState(clients[0]!, (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 1);
    assert.equal(eventCount(dataDir, code), beforeTimeout + 1);
    assert.equal(afterBranchB.view.game?.match?.turn.phase, 'draw');
    assert.equal(afterBranchB.view.seats[0]?.controller, 'human');
    assert.equal(Date.parse(afterBranchB.view.turnDeadlineAt ?? ''), clock.now() + 90_000);

    const beforeBranchA = eventCount(dataDir, code);
    await clock.advance(90_000);
    const afterBranchA = await nextState(clients[0]!, (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 2);
    assert.equal(eventCount(dataDir, code), beforeBranchA + 2);
    assert.equal(afterBranchA.view.game?.match?.turn.phase, 'draw');
    assert.equal(afterBranchA.view.seats[1]?.controller, 'human');
  });

  it('resolves timeout branch c, refunds unrelated pending cards, exposes takeover only to its owner, and accepts the code once', async () => {
    const clock = new ManualClock();
    const opening = ['2s', '3s', '4s', '5h', '5d', '5c', '6s', '7s', '8s'];
    const { app } = await openTempApp({
      clock,
      roomCodeFactory: () => 'C3K1',
      takeoverCodeFactory: () => 'A1B2',
      deckFactory: () => orderedDeck(opening),
      randomIndex: () => 0,
    });
    const { code, sessions, clients } = await startRoom(app, clock, 3);

    const laidDown = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!),
      payload: { type: 'lay_down', group: ['6s', '7s', '8s'] },
    });
    assert.equal(laidDown.statusCode, 200, laidDown.body);
    const draw = await app.inject({ method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'draw_deck' } });
    assert.equal(draw.statusCode, 200, draw.body);
    const firstHand = gameView((await nextState(clients[0]!, (view) => view.game?.match?.turn.phase === 'arrange')).view).players[0]?.hand;
    assert.ok(firstHand?.includes('4s'));
    const discardTarget = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'discard', card: '4s' },
    });
    assert.equal(discardTarget.statusCode, 200, discardTarget.body);

    for (const seat of [1, 2]) {
      const drawOther = await app.inject({ method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[seat]!), payload: { type: 'draw_deck' } });
      assert.equal(drawOther.statusCode, 200, drawOther.body);
      const view = await nextState(clients[seat]!, (snapshot) => snapshot.game?.match?.turn.seat === seat && snapshot.game.match.turn.phase === 'arrange');
      const ownHand = gameView(view.view).players[seat]?.hand;
      assert.ok(ownHand?.length);
      const discardOther = await app.inject({
        method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[seat]!),
        payload: { type: 'discard', card: ownHand[0]! },
      });
      assert.equal(discardOther.statusCode, 200, discardOther.body);
    }

    const drawFromDiscard = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!),
      payload: { type: 'draw_discard', target: '4s', jago: ['2s', '3s'] },
    });
    assert.equal(drawFromDiscard.statusCode, 200, drawFromDiscard.body);
    const setPending = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!),
      payload: { type: 'table_set', groups: [['2s', '3s', '4s'], ['5h', '5d', '5c']] },
    });
    assert.equal(setPending.statusCode, 200, setPending.body);
    const phaseArrange = await nextState(clients[0]!, (view) => view.game?.players[0]?.pending?.length === 2);
    assert.equal(gameView(phaseArrange.view).players[0]?.pending?.length, 2);

    clients[0]!.abort.abort();
    await flushEvents();
    await clock.advance(90_000);
    const observerBeforeReconnect = await nextState(clients[1]!, (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 1);
    const db = new DatabaseSync(join(apps.get(app)!.dataDir, 'ceki.sqlite3'));
    try {
      const controller = db.prepare('SELECT controller FROM room_seats WHERE room_code = ? AND seat = 0').get(code);
      assert.equal(controller?.controller, 'bot');
      const stored = db.prepare('SELECT event_count FROM games WHERE room_code = ?').get(code);
      assert.equal(typeof stored?.event_count, 'number');
    } finally {
      db.close();
    }
    const ownerClient = await connectSse(app, sessions[0]!);
    const ownerView = await nextState(ownerClient, (view) => view.takeoverChallenge !== undefined);
    assert.equal(ownerView.view.takeoverChallenge, 'A1B2');
    const observerView = await nextState(
      clients[1]!,
      (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 1,
    );
    assert.ok(observerView.id !== null && observerBeforeReconnect.id !== null && observerView.id > observerBeforeReconnect.id);
    assert.equal(Object.hasOwn(observerView.view, 'takeoverChallenge'), false);
    const badTakeover = await app.inject({
      method: 'POST', url: '/api/game/takeover', headers: authHeaders(sessions[0]!), payload: { code: 'NOPE' },
    });
    assert.equal(badTakeover.json<{ error: { code: string } }>().error.code, 'takeover_code_invalid');
    const takeover = await app.inject({
      method: 'POST', url: '/api/game/takeover', headers: authHeaders(sessions[0]!), payload: { code: 'A1B2' },
    });
    assert.equal(takeover.statusCode, 200, takeover.body);
    const duplicateTakeover = await app.inject({
      method: 'POST', url: '/api/game/takeover', headers: authHeaders(sessions[0]!), payload: { code: 'A1B2' },
    });
    assert.equal(duplicateTakeover.statusCode, 409);
  });

  it('runs a full four-client match to a Ceki win over SSE', async () => {
    const clock = new ManualClock();
    const prefix = [
      '2s', '3s', '4s', '5s', '6s', '7s', '8s',
      '2d', '3d', '4d', '5d', '6d', '7d', '8d',
      '2h', '3h', '4h', '5h', '6h', '7h', '8h',
      '2c', '3c', '4c', '5c', '6c', '7c', '8c',
    ];
    const deck = prefixedDeck(prefix);
    const drawn = deck[28]!;
    const { app } = await openTempApp({
      clock,
      roomCodeFactory: () => 'C3W4',
      deckFactory: () => [...deck],
    });
    const { sessions, clients } = await startRoom(app, clock, 4);

    await sendAction(app, sessions[0]!, {
      type: 'lay_down',
      group: ['2s', '3s', '4s', '5s', '6s', '7s', '8s'].map(card),
    });
    await sendAction(app, sessions[0]!, { type: 'draw_deck' });
    const arranged = await nextState(
      clients[0]!,
      (view) => view.phase === 'playing' && view.game?.match?.turn.phase === 'arrange',
    );
    assert.deepEqual(gameView(arranged.view).players[0]?.hand, [drawn]);
    await sendAction(app, sessions[0]!, { type: 'discard', card: drawn });

    for (const client of clients) {
      const ended = await nextState(client, (view) => view.phase === 'results');
      const match = gameView(ended.view).match;
      assert.equal(match?.endReason, 'ceki');
      assert.equal(match?.endSeat, 0);
      assert.equal(match?.finisher, drawn);
      const score = match?.scores?.find(({ seat }) => seat === 0);
      assert.ok(score !== undefined && score.combo > 0 && score.finisher > 0);
    }
  });

  it('runs a full four-client match to an Explosion over SSE', async () => {
    const clock = new ManualClock();
    const deck = prefixedDeck(explosionFixture.deckPrefix);
    const { app } = await openTempApp({
      clock,
      roomCodeFactory: () => 'XPL4',
      deckFactory: () => [...deck],
    });
    const { sessions, clients } = await startRoom(app, clock, 4);
    const pickupTurn = explosionFixture.actions.pickupTargetOnTurn;
    const tableSetTurn = explosionFixture.actions.tableSetOnTurn.turn;

    for (let turn = 1; turn < pickupTurn; turn += 1) {
      const seat = (turn - 1) % 4;
      const drawn = deck[28 + turn - 1]!;
      await sendAction(app, sessions[seat]!, { type: 'draw_deck' });
      if (turn === tableSetTurn) {
        await sendAction(app, sessions[seat]!, {
          type: 'table_set',
          groups: explosionFixture.actions.tableSetOnTurn.groups.map((group) => group.map(card)),
        });
      }
      const discarded = turn === explosionFixture.actions.discardTargetOnTurn
        ? card(explosionFixture.target)
        : drawn;
      await sendAction(app, sessions[seat]!, { type: 'discard', card: discarded });
    }

    await sendAction(app, sessions[0]!, {
      type: 'draw_discard',
      target: card(explosionFixture.target),
      jago: [card('5s'), card('6s')],
    });
    await sendAction(app, sessions[0]!, {
      type: 'table_set',
      groups: explosionFixture.actions.afterPickup.tableSet.map((group) => group.map(card)),
    });
    await sendAction(app, sessions[0]!, {
      type: 'discard',
      card: card(explosionFixture.actions.afterPickup.discard),
    });

    for (const client of clients) {
      const ended = await nextState(client, (view) => view.phase === 'results', 200);
      const match = gameView(ended.view).match;
      assert.equal(match?.endReason, 'explosion');
      assert.equal(match?.endSeat, 0);
      assert.equal(match?.finisher, null);
      const scores = match?.scores ?? [];
      assert.equal(scores.find(({ seat }) => seat === 0)?.total, explosionFixture.expected.explosionScore);
      for (const score of scores.filter(({ seat }) => seat !== 0)) {
        assert.equal(score.total, explosionFixture.expected.otherScores);
      }
    }
  });

  it('runs a full three-client match until the Deck is empty over SSE', async () => {
    const clock = new ManualClock();
    const deck = prefixedDeck(deckEmptyFixture.deckPrefix);
    const { app } = await openTempApp({
      clock,
      roomCodeFactory: () => 'D3CK',
      deckFactory: () => [...deck],
    });
    const { sessions, clients } = await startRoom(app, clock, 3);
    for (const client of clients) client.abort.abort();
    await flushEvents();

    for (let turn = 1; turn <= deckEmptyFixture.drawCount; turn += 1) {
      const seat = (turn - 1) % 3;
      const drawn = deck[27 + turn - 1]!;
      await sendAction(app, sessions[seat]!, { type: 'draw_deck' });
      await sendAction(app, sessions[seat]!, { type: 'discard', card: drawn });
    }

    for (const session of sessions) {
      const client = await connectSse(app, session);
      const ended = await nextState(client, (view) => view.phase === 'results');
      const match = gameView(ended.view).match;
      assert.equal(match?.endReason, 'deck_empty');
      assert.equal(match?.endSeat, 0);
      assert.equal(match?.finisher, null);
      assert.equal(match?.deckCount, 0);
    }
  });

  it('restores pending combos and private draw metadata when reconnecting mid-arrange', async () => {
    const clock = new ManualClock();
    const deck = prefixedDeck(lockingFixture.deckPrefix);
    const { app } = await openTempApp({
      clock,
      roomCodeFactory: () => 'R3CN',
      deckFactory: () => [...deck],
    });
    const { sessions, clients } = await startRoom(app, clock, 3);

    await sendAction(app, sessions[0]!, { type: 'draw_deck' });
    await sendAction(app, sessions[0]!, { type: 'discard', card: card('4s') });
    await sendAction(app, sessions[1]!, { type: 'draw_deck' });
    await sendAction(app, sessions[1]!, { type: 'discard', card: card('Qc') });
    await sendAction(app, sessions[2]!, { type: 'draw_deck' });
    await sendAction(app, sessions[2]!, { type: 'discard', card: card('Kc') });
    await sendAction(app, sessions[0]!, {
      type: 'draw_discard',
      target: card('4s'),
      jago: [card('5s'), card('6s')],
    });
    await sendAction(app, sessions[0]!, {
      type: 'table_set',
      groups: [['4s', '5s', '6s'].map(card)],
    });

    clients[0]!.abort.abort();
    await flushEvents();
    const reconnected = await connectSse(app, sessions[0]!);
    const restored = await nextState(
      reconnected,
      (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 0 && view.game.match.turn.phase === 'arrange',
    );
    const restoredGame = gameView(restored.view);
    assert.deepEqual(restoredGame.match?.turn.draw, {
      kind: 'discard',
      target: '4s',
      jago: ['5s', '6s'],
      above: ['Qc', 'Kc'],
    });
    assert.deepEqual(restoredGame.players[0]?.pending, [['4s', '5s', '6s'].map(card)]);

    const observer = await connectSse(app, sessions[1]!);
    const observerView = await nextState(
      observer,
      (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 0 && view.game.match.turn.phase === 'arrange',
    );
    const observerGame = gameView(observerView.view);
    assert.equal(Object.hasOwn(observerGame.match!.turn, 'draw'), false);
    assert.equal(Object.hasOwn(observerGame.players[0]!, 'pending'), false);
    assert.equal(Object.hasOwn(observerGame.players[0]!, 'hand'), false);
  });

  it('burns a room after every disconnected human seat is converted to a bot', async () => {
    const clock = new ManualClock();
    const { app, dataDir } = await openTempApp({ clock, roomCodeFactory: () => 'B0T9', randomIndex: () => 0 });
    const { code, clients } = await startRoom(app, clock, 3);
    for (const client of clients) client.abort.abort();
    await flushEvents();

    for (let seat = 0; seat < 3; seat += 1) await clock.advance(90_000);
    const db = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    try {
      assert.equal(db.prepare('SELECT status FROM rooms WHERE code = ?').get(code)?.status, 'burned');
      assert.equal(db.prepare('SELECT status FROM games WHERE room_code = ?').get(code)?.status, 'burned');
      const botCount = db.prepare("SELECT COUNT(*) AS count FROM room_seats WHERE room_code = ? AND controller = 'bot'").get(code);
      assert.equal(botCount?.count, 3);
    } finally {
      db.close();
    }
  });

  it('restores an active game and session after restart without duplicating events, then runs the original deadline once', async () => {
    const clock = new ManualClock();
    const { app: firstApp, dataDir } = await openTempApp({ clock, roomCodeFactory: () => 'R3ST', randomIndex: () => 0 });
    const { code, sessions, clients } = await startRoom(firstApp, clock, 3);
    const draw = await firstApp.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(sessions[0]!), payload: { type: 'draw_deck' },
    });
    assert.equal(draw.statusCode, 200, draw.body);
    const before = await nextState(clients[0]!, (view) => view.game?.match?.turn.phase === 'arrange');
    const beforeGame = gameView(before.view);
    const countBefore = eventCount(dataDir, code);

    for (const client of clients) client.abort.abort();
    await flushEvents();
    await closeApp(firstApp);

    const secondApp = await openAppAt(dataDir, { clock, randomIndex: () => 0 });
    assert.equal(eventCount(dataDir, code), countBefore);
    const me = await secondApp.inject({ method: 'GET', url: '/api/auth/me', headers: authHeaders(sessions[0]!) });
    assert.equal(me.statusCode, 200);
    const reconnected = await connectSse(secondApp, sessions[0]!);
    const recovered = await nextState(reconnected, (view) => view.phase === 'playing' && view.game?.match?.turn.phase === 'arrange');
    assert.deepEqual(gameView(recovered.view), beforeGame);
    assert.equal(recovered.view.roomCode, code);

    await clock.advance(30_000);
    assert.equal(eventCount(dataDir, code), countBefore);
    await clock.advance(60_000);
    await nextState(reconnected, (view) => view.phase === 'playing' && view.game?.match?.turn.seat === 1);
    assert.equal(eventCount(dataDir, code), countBefore + 1);
  });

  it('resets a pre-restart lobby countdown until all original sessions reconnect and are ready', async () => {
    const clock = new ManualClock();
    const { app: firstApp, dataDir } = await openTempApp({ clock, roomCodeFactory: () => 'C0UN' });
    const sessions = await Promise.all(Array.from({ length: 3 }, (_, index) => createGuest(firstApp, `Countdown ${index}`)));
    const code = await createRoom(firstApp, sessions[0]!);
    await joinRoom(firstApp, sessions[1]!, code);
    await joinRoom(firstApp, sessions[2]!, code);
    const clients = await Promise.all(sessions.map((session) => connectSse(firstApp, session)));
    for (const client of clients) await nextState(client, (view) => view.phase === 'waiting');
    for (const session of sessions) await ready(firstApp, session);
    await nextState(clients[0]!, (view) => view.phase === 'countdown');
    for (const client of clients) client.abort.abort();
    await flushEvents();
    await closeApp(firstApp);

    const secondApp = await openAppAt(dataDir, { clock });
    const reconnectedClients = await Promise.all(sessions.map((session) => connectSse(secondApp, session)));
    for (const client of reconnectedClients) await nextState(client, (view) => view.phase === 'countdown');
    await clock.advance(5_000);
    for (const client of reconnectedClients) await nextState(client, (view) => view.phase === 'playing');
  });

  it('serves winner history only to participating Google and guest identities and rejects malformed cursors', async () => {
    const keyPair = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const jwk = keyPair.publicKey.export({ format: 'jwk' });
    const { app, dataDir } = await openTempApp({
      googleClientId: 'ceki-m9-test-client',
      googleJwks: [{ ...jwk, kid: 'm9-local-test-key', alg: 'RS256', use: 'sig' } as JsonWebKey],
    });
    const google = await createGoogleSession(app, keyPair.privateKey);
    const guestOne = await createGuest(app, 'Pemain Tamu 1');
    const guestTwo = await createGuest(app, 'Pemain Tamu 2');
    const unrelated = await createGuest(app, 'Pemain Lain');
    const players: GamePlayer[] = [google, guestOne, guestTwo].map((session, seat) => ({
      seat, playerId: session.user.id, name: session.user.displayName,
    }));
    const record = finishedHistoryRecord(players);
    seedHistoryDatabase(dataDir, record);

    const googleHistory = await app.inject({ method: 'GET', url: '/api/history', headers: authHeaders(google) });
    assert.equal(googleHistory.statusCode, 200, googleHistory.body);
    const googleItems = googleHistory.json<{ items: Array<{ gameId: string; position: number; source: string }> }>().items;
    assert.equal(googleItems.length, 1);
    assert.equal(googleItems[0]?.gameId, record.gameId);
    assert.equal(googleItems[0]?.source, 'custom_room');

    const guestHistory = await app.inject({ method: 'GET', url: '/api/history', headers: authHeaders(guestOne) });
    assert.equal(guestHistory.json<{ items: unknown[] }>().items.length, 1);
    const unrelatedHistory = await app.inject({ method: 'GET', url: '/api/history', headers: authHeaders(unrelated) });
    assert.deepEqual(unrelatedHistory.json<{ items: unknown[] }>().items, []);
    const detail = await app.inject({ method: 'GET', url: `/api/history/${record.gameId}`, headers: authHeaders(guestTwo) });
    assert.equal(detail.statusCode, 200, detail.body);
    assert.ok(detail.json<{ game: { matches: unknown[] } }>().game.matches.length >= 1);
    const privateDetail = await app.inject({ method: 'GET', url: `/api/history/${record.gameId}`, headers: authHeaders(unrelated) });
    assert.equal(privateDetail.statusCode, 404);

    for (const url of ['/api/history?cursor=1e0', '/api/history?limit=0', '/api/history?limit=1&limit=2']) {
      const invalid = await app.inject({ method: 'GET', url, headers: authHeaders(google) });
      assert.equal(invalid.statusCode, 400, `${url}: ${invalid.body}`);
    }
    const schema = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    try {
      const gameColumns = schema.prepare('PRAGMA table_info(games)').all().map((row) => row.name);
      assert.equal(gameColumns.some((name) => ['total', 'winner', 'elo'].includes(String(name))), false);
    } finally {
      schema.close();
    }
  });

  it('preserves an invalid persisted event log and closes only its room during recovery', async () => {
    const clock = new ManualClock();
    const { app: firstApp, dataDir } = await openTempApp({ clock, roomCodeFactory: () => 'B4D9' });
    const { code, clients } = await startRoom(firstApp, clock, 3);
    for (const client of clients) client.abort.abort();
    await flushEvents();
    await closeApp(firstApp);

    const db = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    try {
      db.prepare("UPDATE game_events SET event_json = '{' WHERE game_id = (SELECT active_game_id FROM rooms WHERE code = ?) AND seq = 1").run(code);
    } finally {
      db.close();
    }
    const secondApp = await openAppAt(dataDir, { clock });
    const recoveredDb = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    try {
      assert.equal(recoveredDb.prepare('SELECT status FROM rooms WHERE code = ?').get(code)?.status, 'closed');
      assert.equal(recoveredDb.prepare('SELECT event_json FROM game_events WHERE game_id = (SELECT active_game_id FROM rooms WHERE code = ?) AND seq = 1').get(code)?.event_json, '{');
      assert.deepEqual((await secondApp.inject({ method: 'GET', url: '/api/health' })).json(), { ok: true });
    } finally {
      recoveredDb.close();
    }
  });

  it('takes a pre-migration backup into a separate directory and keeps the database migration transactional', async () => {
    const dataDir = await mkdtemp(join(tmpdir(), 'ceki-m9-migration-'));
    const backupDir = await mkdtemp(join(tmpdir(), 'ceki-m9-backups-'));
    const previousBackupDir = process.env.BACKUP_DIR;
    const legacy = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
    legacy.exec('CREATE TABLE legacy_rows (id INTEGER PRIMARY KEY, value TEXT NOT NULL); INSERT INTO legacy_rows(value) VALUES(\'preserved\');');
    legacy.close();
    process.env.BACKUP_DIR = backupDir;
    let store: Store | null = null;
    try {
      store = await Store.open(dataDir);
      assert.equal(store.db.prepare('SELECT value FROM legacy_rows').get()?.value, 'preserved');
      assert.equal(store.db.prepare('SELECT version FROM schema_migrations').get()?.version, 1);
      const backups = (await readdir(backupDir)).filter((file) => file.endsWith('.sqlite3'));
      assert.equal(backups.length, 1);
      const backup = new DatabaseSync(join(backupDir, backups[0]!));
      try {
        assert.equal(backup.prepare('SELECT value FROM legacy_rows').get()?.value, 'preserved');
        assert.equal(backup.prepare('SELECT 1 FROM sqlite_master WHERE type = \'table\' AND name = \'users\'').get(), undefined);
      } finally {
        backup.close();
      }
      assert.equal(existsSync(join(backupDir, backups[0]!)), true);
      assert.ok((await stat(join(backupDir, backups[0]!))).size > 0);
      assert.equal((await readdir(backupDir)).some((file) => file.endsWith('.tmp')), false);
    } finally {
      store?.close();
      if (previousBackupDir === undefined) delete process.env.BACKUP_DIR;
      else process.env.BACKUP_DIR = previousBackupDir;
      await rm(dataDir, { recursive: true, force: true });
      await rm(backupDir, { recursive: true, force: true });
    }
  });

  it('does not register legacy host operations or accept their action names', async () => {
    const { app } = await openTempApp();
    const session = await createGuest(app, 'No Host');
    for (const url of [
      '/api/host/claim', '/api/host/skip', '/api/host/release-seat', '/api/host/cancel',
      '/api/lobby/kick', '/api/lobby/join', '/api/lobby/leave', '/api/lobby/ready',
      '/api/game/start', '/api/game/next-match', '/api/game/back-to-lobby', '/api/game/claim-seat',
    ]) {
      const response = await app.inject({ method: 'POST', url, headers: authHeaders(session), payload: {} });
      assert.equal(response.statusCode, 404, `${url} must not be registered`);
    }
    const oldAction = await app.inject({
      method: 'POST', url: '/api/game/action', headers: authHeaders(session), payload: { type: 'skip' },
    });
    assert.equal(oldAction.statusCode, 400);
  });
});

function eventCount(dataDir: string, roomCode: string): number {
  const db = new DatabaseSync(join(dataDir, 'ceki.sqlite3'));
  try {
    const row = db.prepare('SELECT event_count FROM games WHERE room_code = ? ORDER BY created_at DESC LIMIT 1').get(roomCode);
    if (typeof row?.event_count !== 'number') throw new Error(`No game event count for ${roomCode}.`);
    return row.event_count;
  } finally {
    db.close();
  }
}
