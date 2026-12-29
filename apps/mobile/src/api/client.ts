import { ROOM_CODE_LENGTH, type PlayerAction } from '@ceki/engine';
import type { HistoryGame, HistoryItem, UserView } from '@ceki/shared';
import EventSource from 'react-native-sse';

import { motion } from '../theme/tokens';

export class ApiError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = 'ApiError';
    this.code = code;
  }
}

export interface HistoryPage {
  items: HistoryItem[];
  nextCursor: string | null;
}

export interface ApiClient {
  readonly baseUrl: string;
  health(): Promise<void>;
  createGuest(): Promise<{ token: string; user: UserView }>;
  loginGoogle(idToken: string): Promise<{ token: string; user: UserView }>;
  me(token: string): Promise<UserView>;
  updateName(token: string, displayName: string): Promise<UserView>;
  logout(token: string): Promise<void>;
  createRoom(token: string, name: string): Promise<string>;
  joinRoom(token: string, code: string, name: string): Promise<string>;
  setReady(token: string, ready: boolean): Promise<void>;
  leaveRoom(token: string): Promise<void>;
  gameAction(token: string, action: PlayerAction): Promise<void>;
  takeover(token: string, code: string): Promise<void>;
  history(token: string, cursor?: string): Promise<HistoryPage>;
  historyDetail(token: string, gameId: string): Promise<HistoryGame>;
  readyNext(token: string): Promise<void>;
  events(token: string): EventSource<'state'>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUserView(value: unknown): value is UserView {
  return isRecord(value) && typeof value.id === 'string' &&
    (value.kind === 'guest' || value.kind === 'google') &&
    (value.guestId === null || typeof value.guestId === 'string') &&
    typeof value.displayName === 'string' &&
    (value.email === null || typeof value.email === 'string') &&
    (value.avatarUrl === null || typeof value.avatarUrl === 'string');
}

function isHistoryItem(value: unknown): value is HistoryItem {
  return isRecord(value) && typeof value.gameId === 'string' && Number.isInteger(value.position) &&
    typeof value.playerName === 'string' && Array.isArray(value.coPlayers) &&
    value.coPlayers.every((name: unknown) => typeof name === 'string') &&
    typeof value.endedAt === 'string' && value.source === 'custom_room';
}

function isHistoryGame(value: unknown): value is HistoryGame {
  if (!isRecord(value) || typeof value.gameId !== 'string' || !Number.isInteger(value.position) ||
    typeof value.winnerName !== 'string' || !Array.isArray(value.players) ||
    !value.players.every((player: unknown) => isRecord(player) && Number.isInteger(player.seat) && typeof player.name === 'string') ||
    !Array.isArray(value.matches) || typeof value.endedAt !== 'string' || value.source !== 'custom_room') return false;
  return value.matches.every((match: unknown) => {
    if (!isRecord(match) || !Number.isInteger(match.matchIndex) || !Array.isArray(match.scores)) return false;
    return match.scores.every((score: unknown) =>
      isRecord(score) && Number.isInteger(score.seat) &&
      typeof score.combo === 'number' && typeof score.finisher === 'number' &&
      typeof score.unmatched === 'number' && typeof score.trap === 'number' &&
      typeof score.explosion === 'number' && typeof score.total === 'number');
  });
}

function isRoomCode(value: unknown): value is string {
  return typeof value === 'string' && value.length === ROOM_CODE_LENGTH && /^[A-Z0-9]+$/.test(value);
}

function responseErrorCode(value: unknown): string {
  if (isRecord(value) && isRecord(value.error) && typeof value.error.code === 'string') {
    return value.error.code;
  }
  return 'bad_request';
}

export function createApiClient(baseUrl: string, fetcher: typeof fetch = fetch): ApiClient {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');

  async function request(
    path: string,
    method: 'GET' | 'POST' | 'PATCH' = 'GET',
    body?: object,
    token?: string,
  ): Promise<unknown> {
    if (normalizedBaseUrl.length === 0) throw new ApiError('network');

    const headers: Record<string, string> = { accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (token !== undefined) headers.authorization = `Bearer ${token}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), motion.connectionTimeout);
    try {
      const init: RequestInit = { method, headers, signal: controller.signal };
      if (body !== undefined) init.body = JSON.stringify(body);
      const response = await fetcher(`${normalizedBaseUrl}${path}`, init);
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new ApiError(response.ok ? 'bad_request' : 'network');
      }
      if (!response.ok) throw new ApiError(responseErrorCode(payload));
      return payload;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('network');
    } finally {
      clearTimeout(timeout);
    }
  }

  function sessionFrom(value: unknown): { token: string; user: UserView } {
    if (!isRecord(value) || value.ok !== true || typeof value.token !== 'string' || value.token.length === 0 || !isUserView(value.user)) {
      throw new ApiError('bad_request');
    }
    return { token: value.token, user: value.user };
  }

  function userFrom(value: unknown): UserView {
    if (!isRecord(value) || value.ok !== true || !isUserView(value.user)) throw new ApiError('bad_request');
    return value.user;
  }

  function okFrom(value: unknown): void {
    if (!isRecord(value) || value.ok !== true) throw new ApiError('bad_request');
  }

  function roomCodeFrom(value: unknown): string {
    if (!isRecord(value) || value.ok !== true || !isRoomCode(value.roomCode)) throw new ApiError('bad_request');
    return value.roomCode;
  }

  return {
    baseUrl: normalizedBaseUrl,
    async health(): Promise<void> {
      okFrom(await request('/api/health'));
    },
    async createGuest(): Promise<{ token: string; user: UserView }> {
      return sessionFrom(await request('/api/auth/guest', 'POST', {}));
    },
    async loginGoogle(idToken: string): Promise<{ token: string; user: UserView }> {
      return sessionFrom(await request('/api/auth/google', 'POST', { idToken }));
    },
    async me(token: string): Promise<UserView> {
      return userFrom(await request('/api/auth/me', 'GET', undefined, token));
    },
    async updateName(token: string, displayName: string): Promise<UserView> {
      return userFrom(await request('/api/auth/me', 'PATCH', { displayName }, token));
    },
    async logout(token: string): Promise<void> {
      okFrom(await request('/api/auth/logout', 'POST', {}, token));
    },
    async createRoom(token: string, name: string): Promise<string> {
      return roomCodeFrom(await request('/api/rooms/create', 'POST', { name }, token));
    },
    async joinRoom(token: string, code: string, name: string): Promise<string> {
      return roomCodeFrom(await request('/api/rooms/join', 'POST', { code, name }, token));
    },
    async setReady(token: string, ready: boolean): Promise<void> {
      okFrom(await request('/api/rooms/ready', 'POST', { ready }, token));
    },
    async leaveRoom(token: string): Promise<void> {
      okFrom(await request('/api/rooms/leave', 'POST', {}, token));
    },
    async gameAction(token: string, action: PlayerAction): Promise<void> {
      okFrom(await request('/api/game/action', 'POST', action, token));
    },
    async takeover(token: string, code: string): Promise<void> {
      okFrom(await request('/api/game/takeover', 'POST', { code }, token));
    },
    async readyNext(token: string): Promise<void> {
      okFrom(await request('/api/game/ready-next', 'POST', {}, token));
    },
    async history(token: string, cursor?: string): Promise<HistoryPage> {
      const query = cursor === undefined ? '' : `?cursor=${encodeURIComponent(cursor)}`;
      const value = await request(`/api/history${query}`, 'GET', undefined, token);
      if (!isRecord(value) || value.ok !== true || !Array.isArray(value.items) ||
        !value.items.every(isHistoryItem) || !(value.nextCursor === null || typeof value.nextCursor === 'string')) {
        throw new ApiError('bad_request');
      }
      return { items: value.items, nextCursor: value.nextCursor };
    },
    async historyDetail(token: string, gameId: string): Promise<HistoryGame> {
      const value = await request(`/api/history/${encodeURIComponent(gameId)}`, 'GET', undefined, token);
      if (!isRecord(value) || value.ok !== true || !isHistoryGame(value.game)) {
        throw new ApiError('bad_request');
      }
      return value.game;
    },
    events(token: string): EventSource<'state'> {
      if (normalizedBaseUrl.length === 0) throw new ApiError('network');
      return new EventSource<'state'>(`${normalizedBaseUrl}/api/events`, {
        headers: { authorization: `Bearer ${token}` },
        pollingInterval: motion.sseReconnect,
      });
    },
  };
}
