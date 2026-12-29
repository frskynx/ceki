import type { HistoryGame, HistoryItem } from '@ceki/shared';

export type HistorySource = 'custom_room' | 'ai_local';

export interface HistoryListEntry {
  gameId: string;
  position: number;
  playerName: string;
  coPlayers: string[];
  endedAt: string;
  source: HistorySource;
}

export interface HistoryDetail {
  gameId: string;
  position: number;
  winnerName: string;
  players: Array<{ seat: number; name: string }>;
  matches: HistoryGame['matches'];
  endedAt: string;
  source: HistorySource;
}

export function fromServerHistoryItem(item: HistoryItem): HistoryListEntry {
  return { ...item, source: 'custom_room' };
}

export function fromServerHistoryGame(game: HistoryGame): HistoryDetail {
  return { ...game, source: 'custom_room' };
}
