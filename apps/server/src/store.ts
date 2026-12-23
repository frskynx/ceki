import { chmod, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { writeDatabaseBackup } from './backup.js';
import { DatabaseSync, type SQLOutputValue } from 'node:sqlite';
import { isCardId, type CardId, type GameEvent, type GamePlayer, type GameRecord } from '@ceki/engine';

export type RoomStatus = 'waiting' | 'countdown' | 'playing' | 'results' | 'burned' | 'closed';
export type Controller = 'human' | 'bot';

export interface RoomRow {
  code: string;
  status: RoomStatus;
  activeGameId: string | null;
  countdownEndsAt: string | null;
  turnDeadlineAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoomSeatRow {
  roomCode: string;
  seat: number;
  userId: string;
  sessionHash: string;
  displayName: string;
  ready: boolean;
  readyNext: boolean;
  controller: Controller;
  botSince: string | null;
}

export interface StoredGame {
  record: GameRecord;
  roomCode: string;
  status: 'active' | 'finished' | 'burned';
  createdAt: string;
  endedAt: string | null;
  eventCount: number;
}

function readText(row: Record<string, SQLOutputValue>, key: string): string {
  const value = row[key];
  if (typeof value !== 'string') throw new Error(`Database field ${key} is not text.`);
  return value;
}

function readNullableText(row: Record<string, SQLOutputValue>, key: string): string | null {
  const value = row[key];
  if (value === null) return null;
  if (typeof value !== 'string') throw new Error(`Database field ${key} is not nullable text.`);
  return value;
}

function readNumber(row: Record<string, SQLOutputValue>, key: string): number {
  const value = row[key];
  if (typeof value !== 'number') throw new Error(`Database field ${key} is not numeric.`);
  return value;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isCardArray(value: unknown): value is CardId[] {
  return isStringArray(value) && value.every(isCardId);
}

function isGameEvent(value: unknown): value is GameEvent {
  if (typeof value !== 'object' || value === null || !('type' in value) || !('at' in value)) return false;
  const event = value as Record<string, unknown>;
  if (typeof event.at !== 'string') return false;

  switch (event.type) {
    case 'match_started':
      return Number.isInteger(event.matchIndex) && Number.isInteger(event.starterSeat) && isCardArray(event.deck);
    case 'drew_from_deck':
      return Number.isInteger(event.seat);
    case 'drew_from_discard':
      return Number.isInteger(event.seat) && isCardId(String(event.target)) &&
        Array.isArray(event.jago) && event.jago.length === 2 && event.jago.every((card) => isCardId(String(card)));
    case 'table_set':
      return Number.isInteger(event.seat) && Array.isArray(event.groups) && event.groups.every(isCardArray);
    case 'discarded':
      return Number.isInteger(event.seat) && isCardId(String(event.card));
    case 'laid_down': {
      if (!Number.isInteger(event.seat) || !isCardArray(event.group) || typeof event.turn !== 'object' || event.turn === null) return false;
      const turn = event.turn as Record<string, unknown>;
      return Number.isInteger(turn.number) && Number.isInteger(turn.seat) && (turn.phase === 'draw' || turn.phase === 'arrange');
    }
    default:
      return false;
  }
}

function parseEvent(json: string): GameEvent {
  let value: unknown;
  try {
    value = JSON.parse(json) as unknown;
  } catch {
    throw new Error('Game event is not valid JSON.');
  }
  if (!isGameEvent(value)) throw new Error('Game event has an invalid shape.');
  return value;
}

function parseRoom(row: Record<string, SQLOutputValue>): RoomRow {
  const status = readText(row, 'status');
  if (!['waiting', 'countdown', 'playing', 'results', 'burned', 'closed'].includes(status)) {
    throw new Error('Room status is invalid.');
  }
  return {
    code: readText(row, 'code'),
    status: status as RoomStatus,
    activeGameId: readNullableText(row, 'active_game_id'),
    countdownEndsAt: readNullableText(row, 'countdown_ends_at'),
    turnDeadlineAt: readNullableText(row, 'turn_deadline_at'),
    createdAt: readText(row, 'created_at'),
    updatedAt: readText(row, 'updated_at'),
  };
}

function parseSeat(row: Record<string, SQLOutputValue>): RoomSeatRow {
  const controller = readText(row, 'controller');
  if (controller !== 'human' && controller !== 'bot') throw new Error('Seat controller is invalid.');
  return {
    roomCode: readText(row, 'room_code'),
    seat: readNumber(row, 'seat'),
    userId: readText(row, 'user_id'),
    sessionHash: readText(row, 'session_hash'),
    displayName: readText(row, 'display_name'),
    ready: readNumber(row, 'ready') === 1,
    readyNext: readNumber(row, 'ready_next') === 1,
    controller,
    botSince: readNullableText(row, 'bot_since'),
  };
}

export class Store {
  readonly db: DatabaseSync;
  readonly dataDir: string;
  private closed = false;

  private constructor(dataDir: string, db: DatabaseSync) {
    this.dataDir = dataDir;
    this.db = db;
  }

  static async open(dataDir: string): Promise<Store> {
    await mkdir(dataDir, { recursive: true, mode: 0o700 });
    const databasePath = join(dataDir, 'ceki.sqlite3');
    const db = new DatabaseSync(databasePath);
    try {
      db.exec('PRAGMA foreign_keys = ON;');
      db.exec('PRAGMA journal_mode = WAL;');
      db.exec('PRAGMA synchronous = FULL;');
      db.exec('PRAGMA busy_timeout = 5000;');
      await chmod(databasePath, 0o600);

      const store = new Store(dataDir, db);
      await store.migrate();
      return store;
    } catch (error) {
      db.close();
      throw error;
    }
  }

  transaction<T>(operation: () => T): T {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = operation();
      this.db.exec('COMMIT;');
      return result;
    } catch (error) {
      if (this.db.isTransaction) this.db.exec('ROLLBACK;');
      throw error;
    }
  }

  room(code: string): RoomRow | null {
    const row = this.db.prepare('SELECT * FROM rooms WHERE code = ?').get(code);
    return row === undefined ? null : parseRoom(row);
  }

  activeRooms(): RoomRow[] {
    const rows = this.db.prepare("SELECT * FROM rooms WHERE status IN ('waiting','countdown','playing','results') ORDER BY created_at").all();
    return rows.map(parseRoom);
  }

  seats(roomCode: string): RoomSeatRow[] {
    return this.db.prepare('SELECT * FROM room_seats WHERE room_code = ? ORDER BY seat').all(roomCode).map(parseSeat);
  }

  gameForRoom(roomCode: string): StoredGame | null {
    const row = this.db.prepare('SELECT * FROM games WHERE room_code = ? ORDER BY created_at DESC LIMIT 1').get(roomCode);
    return row === undefined ? null : this.readGameRow(row);
  }

  game(gameId: string): StoredGame | null {
    const row = this.db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
    return row === undefined ? null : this.readGameRow(row);
  }

  userById(userId: string): Record<string, SQLOutputValue> | null {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId) ?? null;
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.db.close();
  }

  private async migrate(): Promise<void> {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );
    `);
    const migration = this.db.prepare('SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1').get();
    const version = migration === undefined ? 0 : readNumber(migration, 'version');
    if (version > 1) throw new Error(`Unsupported database schema version ${version}.`);
    if (version === 1) return;
    const existingTable = this.db.prepare(`
      SELECT 1 AS found FROM sqlite_master
      WHERE type = 'table' AND name NOT IN ('schema_migrations','sqlite_sequence') LIMIT 1
    `).get();
    if (existingTable !== undefined) {
      const backupDir = process.env.BACKUP_DIR ?? '/var/backups/ceki';
      await writeDatabaseBackup(this.db, backupDir);
    }

    this.transaction(() => {
      this.db.exec(`
        CREATE TABLE users (
          id TEXT PRIMARY KEY,
          kind TEXT NOT NULL CHECK (kind IN ('google','guest')),
          google_sub TEXT UNIQUE,
          guest_id TEXT UNIQUE,
          display_name TEXT NOT NULL,
          email TEXT,
          avatar_url TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          CHECK ((kind = 'google' AND google_sub IS NOT NULL AND guest_id IS NULL) OR
                 (kind = 'guest' AND google_sub IS NULL AND guest_id IS NOT NULL))
        );
        CREATE TABLE sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          last_seen_at TEXT NOT NULL,
          revoked_at TEXT
        );
        CREATE INDEX sessions_by_user ON sessions(user_id);
        CREATE TABLE rooms (
          code TEXT PRIMARY KEY,
          status TEXT NOT NULL CHECK (status IN ('waiting','countdown','playing','results','burned','closed')),
          active_game_id TEXT,
          countdown_ends_at TEXT,
          turn_deadline_at TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          active_slot INTEGER GENERATED ALWAYS AS (
            CASE WHEN status IN ('waiting','countdown','playing','results') THEN 1 ELSE NULL END
          ) STORED
        );
        CREATE UNIQUE INDEX one_active_room ON rooms(active_slot) WHERE active_slot IS NOT NULL;
        CREATE TABLE room_seats (
          room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
          seat INTEGER NOT NULL CHECK (seat BETWEEN 0 AND 3),
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          session_hash TEXT NOT NULL REFERENCES sessions(token_hash),
          display_name TEXT NOT NULL,
          ready INTEGER NOT NULL DEFAULT 0 CHECK (ready IN (0,1)),
          ready_next INTEGER NOT NULL DEFAULT 0 CHECK (ready_next IN (0,1)),
          controller TEXT NOT NULL DEFAULT 'human' CHECK (controller IN ('human','bot')),
          bot_since TEXT,
          PRIMARY KEY (room_code, seat),
          UNIQUE (room_code, user_id)
        );
        CREATE INDEX room_seats_by_session ON room_seats(session_hash);
        CREATE TABLE games (
          id TEXT PRIMARY KEY,
          room_code TEXT NOT NULL REFERENCES rooms(code),
          status TEXT NOT NULL CHECK (status IN ('active','finished','burned')),
          schema_version INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          ended_at TEXT,
          event_count INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX games_by_room ON games(room_code, created_at DESC);
        CREATE TABLE game_players (
          game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
          seat INTEGER NOT NULL CHECK (seat BETWEEN 0 AND 3),
          user_id TEXT NOT NULL REFERENCES users(id),
          display_name TEXT NOT NULL,
          PRIMARY KEY (game_id, seat)
        );
        CREATE INDEX game_players_by_user ON game_players(user_id, game_id);
        CREATE TABLE game_events (
          game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
          seq INTEGER NOT NULL,
          at TEXT NOT NULL,
          type TEXT NOT NULL,
          event_json TEXT NOT NULL,
          PRIMARY KEY (game_id, seq)
        );
        INSERT INTO schema_migrations(version, applied_at) VALUES (1, '${new Date().toISOString()}');
      `);
    });
  }

  private readGameRow(row: Record<string, SQLOutputValue>): StoredGame {
    const gameId = readText(row, 'id');
    const roomCode = readText(row, 'room_code');
    const status = readText(row, 'status');
    if (status !== 'active' && status !== 'finished' && status !== 'burned') throw new Error('Game status is invalid.');
    const rawPlayers = this.db.prepare('SELECT seat, user_id, display_name FROM game_players WHERE game_id = ? ORDER BY seat').all(gameId);
    const players: GamePlayer[] = rawPlayers.map((player) => ({
      seat: readNumber(player, 'seat'),
      playerId: readText(player, 'user_id'),
      name: readText(player, 'display_name'),
    }));
    const rawEvents = this.db.prepare('SELECT seq, event_json FROM game_events WHERE game_id = ? ORDER BY seq').all(gameId);
    const events: GameEvent[] = rawEvents.map((event, index) => {
      if (readNumber(event, 'seq') !== index + 1) throw new Error('Game event sequence is not contiguous.');
      return parseEvent(readText(event, 'event_json'));
    });
    const eventCount = readNumber(row, 'event_count');
    if (events.length !== eventCount || players.length < 3 || players.length > 4) throw new Error('Game record is incomplete.');
    return {
      record: {
        schemaVersion: readNumber(row, 'schema_version') as 1,
        gameId,
        createdAt: readText(row, 'created_at'),
        players,
        events,
      },
      roomCode,
      status,
      createdAt: readText(row, 'created_at'),
      endedAt: readNullableText(row, 'ended_at'),
      eventCount,
    };
  }
}
