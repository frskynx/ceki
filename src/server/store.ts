import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GameRecord, GameState } from '../shared/types.js';
import { buildDeck, type CardId } from '../engine/cards.js';
import { reduceGame } from '../engine/reducer.js';
import { parseGameRecord } from './validation.js';

export interface StoredGame {
  record: GameRecord;
  state: GameState;
}

interface StoreOptions {
  now?: () => number;
  warn?: (message: string) => void;
}

function isMissing(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

function hasValidCardLocations(state: GameState): boolean {
  const match = state.currentMatch;
  if (match === null) return false;
  const cards: CardId[] = [
    ...match.deck,
    ...match.discard,
    ...Object.values(match.hands).flat(),
    ...Object.values(match.table).flat(2),
    ...(match.pending?.groups.flat() ?? []),
  ];
  const unique = new Set(cards);
  return cards.length === buildDeck().length && unique.size === cards.length &&
    buildDeck().every((card) => unique.has(card));
}

export class GameStore {
  readonly currentPath: string;
  private readonly dataDir: string;
  private readonly now: () => number;
  private readonly warn: (message: string) => void;

  constructor(dataDir: string, options: StoreOptions = {}) {
    this.dataDir = dataDir;
    this.currentPath = join(dataDir, 'current.json');
    this.now = options.now ?? Date.now;
    this.warn = options.warn ?? ((message) => console.warn(message));
  }

  async load(): Promise<StoredGame | null> {
    let text: string;
    try {
      text = await readFile(this.currentPath, 'utf8');
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }

    let stored: StoredGame | null = null;
    try {
      const parsed = parseGameRecord(JSON.parse(text) as unknown);
      if (parsed !== null) {
        const reduced = reduceGame(parsed);
        if (reduced.ok && hasValidCardLocations(reduced.value)) {
          stored = { record: parsed, state: reduced.value };
        }
      }
    } catch {
      stored = null;
    }

    if (stored !== null) return stored;
    const corruptPath = await this.quarantine();
    this.warn(`Invalid current game moved to ${corruptPath}.`);
    return null;
  }

  async writeCurrent(record: GameRecord): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    const temporaryPath = join(this.dataDir, `.current-${randomUUID()}.tmp`);
    try {
      await writeFile(temporaryPath, JSON.stringify(record), { encoding: 'utf8', flag: 'wx' });
      await rename(temporaryPath, this.currentPath);
    } finally {
      try {
        await unlink(temporaryPath);
      } catch (error) {
        if (!isMissing(error)) throw error;
      }
    }
  }

  async archive(gameId: string): Promise<void> {
    const archiveDir = join(this.dataDir, 'archive');
    const archivePath = join(archiveDir, `${gameId}.json`);
    await mkdir(archiveDir, { recursive: true });
    if (await this.exists(archivePath)) {
      if (await this.exists(this.currentPath)) throw new Error(`Archive already exists for game ${gameId}.`);
      return;
    }
    await rename(this.currentPath, archivePath);
  }

  private async quarantine(): Promise<string> {
    const baseEpoch = this.now();
    let epoch = baseEpoch;
    let target = join(this.dataDir, `current.corrupt-${epoch}.json`);
    while (await this.exists(target)) {
      epoch += 1;
      target = join(this.dataDir, `current.corrupt-${epoch}.json`);
    }
    await rename(this.currentPath, target);
    return target;
  }

  private async exists(path: string): Promise<boolean> {
    try {
      await access(path);
      return true;
    } catch (error) {
      if (isMissing(error)) return false;
      throw error;
    }
  }
}
