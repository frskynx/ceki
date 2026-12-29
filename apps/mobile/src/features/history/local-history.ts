import { rankedSeats, reduceGame } from '@ceki/engine';
import type { LocalAiHistoryEntry } from '../../storage/ai-history';
import type { HistoryDetail, HistoryListEntry } from './types';

const LOCAL_HUMAN_ID = 'local-human';

type DerivedLocal = { detail: HistoryDetail; list: HistoryListEntry };

function deriveLocalHistory(entry: LocalAiHistoryEntry): DerivedLocal | null {
  const replay = reduceGame(entry.record);
  if (!replay.ok) return null;
  const state = replay.value;
  if (state.status !== 'finished' || state.winnerSeat === null) return null;
  const seats = [...state.seats].sort((left, right) => left.seat - right.seat);
  const human = seats.find((seat) => seat.playerId === LOCAL_HUMAN_ID) ?? seats[0];
  if (human === undefined) return null;
  const position = rankedSeats(state).indexOf(human.seat);
  const winner = seats.find((seat) => seat.seat === state.winnerSeat);
  if (position < 0 || winner === undefined) return null;
  const players = seats.map(({ seat, name }) => ({ seat, name }));
  const matches = state.matches.map((match) => ({
    matchIndex: match.matchIndex,
    scores: match.scores.map(({ seat, combo, finisher, unmatched, trap, explosion, total }) => ({
      seat, combo, finisher, unmatched, trap, explosion, total,
    })),
  }));
  const source = 'ai_local' as const;
  const detail: HistoryDetail = {
    gameId: entry.record.gameId,
    position: position + 1,
    winnerName: winner.name,
    players,
    matches,
    endedAt: entry.endedAt,
    source,
  };
  const list: HistoryListEntry = {
    gameId: entry.record.gameId,
    position: position + 1,
    playerName: human.name,
    coPlayers: seats.filter((seat) => seat.seat !== human.seat).map((seat) => seat.name),
    endedAt: entry.endedAt,
    source,
  };
  return { detail, list };
}

export function localHistoryListItem(entry: LocalAiHistoryEntry): HistoryListEntry | null {
  return deriveLocalHistory(entry)?.list ?? null;
}

export function localHistoryDetail(entry: LocalAiHistoryEntry): HistoryDetail | null {
  return deriveLocalHistory(entry)?.detail ?? null;
}

export function localHistoryList(entries: readonly LocalAiHistoryEntry[]): HistoryListEntry[] {
  const items: HistoryListEntry[] = [];
  for (const entry of entries) {
    const item = localHistoryListItem(entry);
    if (item !== null) items.push(item);
  }
  return items;
}
