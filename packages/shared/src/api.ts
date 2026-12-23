import type { GameView, MatchScore } from '@ceki/engine';

export interface UserView {
  id: string;
  kind: 'google' | 'guest';
  guestId: string | null;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
}

export interface RoomSeatView {
  seat: number;
  playerId: string;
  name: string;
  ready: boolean;
  readyNext: boolean;
  connected: boolean;
  controller: 'human' | 'bot';
}

export interface ServerView {
  phase: 'idle' | 'waiting' | 'countdown' | 'playing' | 'results' | 'burned';
  roomCode: string | null;
  viewerSeat: number | null;
  seats: RoomSeatView[];
  countdownEndsAt: string | null;
  turnDeadlineAt: string | null;
  serverTime: string;
  game: GameView | null;
  takeoverChallenge?: string;
}

export interface HistoryItem {
  gameId: string;
  position: number;
  playerName: string;
  coPlayers: string[];
  endedAt: string;
  source: 'custom_room';
}

export interface HistoryMatch {
  matchIndex: number;
  scores: Array<Pick<MatchScore, 'seat' | 'combo' | 'finisher' | 'unmatched' | 'trap' | 'explosion' | 'total'>>;
}

export interface HistoryGame {
  gameId: string;
  position: number;
  winnerName: string;
  players: Array<{ seat: number; name: string }>;
  matches: HistoryMatch[];
  endedAt: string;
  source: 'custom_room';
}
