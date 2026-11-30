import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { GameEvent, GamePlayer, GameRecord } from '../shared/types.js';
import { buildDeck } from '../engine/cards.js';
import { GameStore } from './store.js';

const TIME = '2026-11-30T00:00:00.000Z';
const GAME_ID = '123e4567-e89b-42d3-a456-426614174000';
const directories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'ceki-store-'));
  directories.push(directory);
  return directory;
}

function gameRecord(): GameRecord {
  const players: GamePlayer[] = Array.from({ length: 3 }, (_, seat) => ({
    seat,
    playerId: `0000000${seat}`,
    sessionId: `${seat}`.padStart(32, '0'),
    name: `Pemain ${seat}`,
  }));
  const event: GameEvent = { type: 'match_started', matchIndex: 1, starterSeat: 0, deck: buildDeck(), at: TIME };
  return { schemaVersion: 1, gameId: GAME_ID, createdAt: TIME, players, events: [event] };
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe('GameStore', () => {
  it('loads Fixture D with three matches and an unfinished pending table', async () => {
    const directory = await createTempDirectory();
    const fixture = await readFile(new URL('../../fixtures/games/01-recovery-in-progress.json', import.meta.url), 'utf8');
    await writeFile(join(directory, 'current.json'), fixture, 'utf8');
    const recovered = await new GameStore(directory).load();

    expect(recovered?.state.matches).toHaveLength(2);
    expect(recovered?.state.currentMatch?.matchIndex).toBe(3);
    expect(recovered?.state.currentMatch?.pending?.groups).toEqual([['2s', '3s', '4s']]);
    expect(recovered?.state.seats[3]?.sessionId).toBe('ffffffffffffffffffffffffffffffff');
    expect(recovered?.record.events.some(({ type }) => type === 'turn_skipped')).toBe(true);
  });

  it('loads a finished game fixture', async () => {
    const directory = await createTempDirectory();
    const fixture = await readFile(new URL('../../fixtures/games/02-game-finished.json', import.meta.url), 'utf8');
    await writeFile(join(directory, 'current.json'), fixture, 'utf8');
    const recovered = await new GameStore(directory).load();

    expect(recovered?.state.status).toBe('finished');
    expect(recovered?.state.winnerSeat).not.toBeNull();
  });

  it('quarantines each malformed Fixture D file without deleting its contents', async () => {
    const names = [
      '03-corrupt-truncated.json',
      '04-corrupt-unknown-event.json',
      '05-corrupt-duplicate-cards.json',
      '06-corrupt-wrong-turn.json',
      '07-corrupt-schema-version.json',
    ];
    for (const name of names) {
      const directory = await createTempDirectory();
      const fixture = await readFile(new URL(`../../fixtures/games/${name}`, import.meta.url), 'utf8');
      await writeFile(join(directory, 'current.json'), fixture, 'utf8');
      const store = new GameStore(directory, { now: () => 1234, warn: () => undefined });

      expect(await store.load()).toBeNull();
      const quarantined = (await readdir(directory)).find((file) => file.startsWith('current.corrupt-'));
      expect(quarantined).toBe('current.corrupt-1234.json');
      expect(await readFile(join(directory, quarantined!), 'utf8')).toBe(fixture);
    }
  });

  it('replays 10,000 events in under one second', async () => {
    const directory = await createTempDirectory();
    const record = gameRecord();
    for (let index = 0; index < 10_000; index += 1) {
      record.events.push({ type: 'turn_skipped', seat: index % 3, at: TIME });
    }
    const store = new GameStore(directory);
    await store.writeCurrent(record);
    const startedAt = performance.now();

    const recovered = await store.load();

    expect(recovered?.record.events).toHaveLength(10_001);
    expect(performance.now() - startedAt).toBeLessThan(1_000);
  });

  it('atomically writes and replays the same game record', async () => {
    const directory = await createTempDirectory();
    const store = new GameStore(directory);
    const record = gameRecord();

    await store.writeCurrent(record);
    const recovered = await store.load();

    expect(recovered?.record).toEqual(record);
    expect(recovered?.state.currentMatch?.deck).toEqual(buildDeck().slice(27));
    expect(await readdir(directory)).toEqual(['current.json']);
  });

  it('quarantines truncated or invalid event logs without overwriting them', async () => {
    const directory = await createTempDirectory();
    const warning: string[] = [];
    const store = new GameStore(directory, { now: () => 1_800_000_000_000, warn: (message) => warning.push(message) });
    await writeFile(join(directory, 'current.json'), '{"schemaVersion":', 'utf8');

    expect(await store.load()).toBeNull();
    expect(await readdir(directory)).toEqual(['current.corrupt-1800000000000.json']);
    expect(await readFile(join(directory, 'current.corrupt-1800000000000.json'), 'utf8')).toBe('{"schemaVersion":');
    expect(warning).toHaveLength(1);
  });

  it('quarantines a structurally valid log whose event fails replay validation', async () => {
    const directory = await createTempDirectory();
    const store = new GameStore(directory, { now: () => 1234, warn: () => undefined });
    const invalid = gameRecord();
    const event = invalid.events[0];
    if (event?.type !== 'match_started') throw new Error('Expected a match start event.');
    invalid.events[0] = { ...event, deck: [...event.deck.slice(0, -1), event.deck[0]!] };
    await writeFile(join(directory, 'current.json'), JSON.stringify(invalid), 'utf8');

    expect(await store.load()).toBeNull();
    expect(await readdir(directory)).toEqual(['current.corrupt-1234.json']);
  });

  it('archives by rename and leaves no current game file', async () => {
    const directory = await createTempDirectory();
    const store = new GameStore(directory);
    await store.writeCurrent(gameRecord());

    await store.archive(GAME_ID);

    expect(await readFile(join(directory, 'archive', `${GAME_ID}.json`), 'utf8')).toContain(GAME_ID);
    await expect(readFile(join(directory, 'current.json'), 'utf8')).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
