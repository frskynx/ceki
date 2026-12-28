import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';
import type { ReactNode } from 'react';

import GameRoute from '../../../app/game/[code]';
import type { ServerView } from '@ceki/shared';
import { id } from '../../i18n/id';
import { useServerViewStream } from '../../sse/use-server-view-stream';
import { useApp } from '../../state/app-context';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: () => ({ code: '7K2P' }),
}));
jest.mock('../../sse/use-server-view-stream', () => ({
  useServerViewStream: jest.fn(),
}));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: ReactNode }) => children,
  SafeAreaProvider: ({ children }: { children: ReactNode }) => children,
}));

const mockedUseApp = jest.mocked(useApp);
const mockedUseStream = jest.mocked(useServerViewStream);

function baseContext() {
  return {
    api: { events: jest.fn() },
    session: { token: 'token', user: { id: 'u1', kind: 'guest' as const, guestId: 'g1', displayName: 'Ayu', email: null, avatarUrl: null } },
    retryConnection: async () => undefined,
    runApi: async <T,>(operation: () => Promise<T>) => operation(),
    preferences: { haptics: true },
    setHaptics: async () => undefined,
  } as unknown as ReturnType<typeof useApp>;
}

function baseView(overrides: Partial<ServerView> = {}): ServerView {
  return {
    phase: 'burned',
    roomCode: '7K2P',
    viewerSeat: 0,
    seats: [
      { seat: 0, playerId: 'p0', name: 'Ayu', ready: false, readyNext: false, connected: false, controller: 'bot' },
      { seat: 1, playerId: 'p1', name: 'Budi', ready: false, readyNext: false, connected: false, controller: 'bot' },
      { seat: 2, playerId: 'p2', name: 'Rina', ready: false, readyNext: false, connected: false, controller: 'bot' },
    ],
    countdownEndsAt: null,
    turnDeadlineAt: null,
    serverTime: new Date().toISOString(),
    game: null,
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedUseApp.mockReturnValue(baseContext());
});

describe('game route notices', () => {
  it('shows the exact burned room notice and returns to menu', () => {
    mockedUseStream.mockReturnValue({
      snapshot: { view: baseView({ phase: 'burned' }), receivedAt: Date.now() },
      streamConnected: true,
    });
    render(<GameRoute />);
    expect(screen.getByText(id.game.roomEndedTitle)).toBeTruthy();
    expect(screen.getByText(id.game.roomEndedBody)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: id.game.returnMenu }));
    expect(router.replace).toHaveBeenCalledWith('/menu');
  });

  it('shows a minimal ended match reason for M11 without the full Hasil screen', () => {
    mockedUseStream.mockReturnValue({
      snapshot: {
        view: baseView({
          phase: 'results',
          game: {
            phase: 'in_game',
            viewer: { seat: 0, playerId: 'p0' },
            status: 'active',
            players: [],
            match: {
              matchIndex: 1,
              status: 'ended',
              endReason: 'deck_empty',
              endSeat: 0,
              finisher: null,
              deckCount: 0,
              discard: ['2s'],
              turn: { number: 4, seat: 0, phase: 'arrange' },
              scores: [],
            },
            totals: { 0: 0 },
            reachedAt: { 0: 0 },
            totalsPrev: { 0: 0 },
            overtaken: [],
            winnerSeat: null,
          },
        }),
        receivedAt: Date.now(),
      },
      streamConnected: true,
    });
    render(<GameRoute />);
    expect(screen.getByText(id.game.matchEndedTitle)).toBeTruthy();
    expect(screen.getByText(id.game.endReasonDeckEmpty)).toBeTruthy();
    expect(screen.queryByText(/Siap Lanjut/i)).toBeNull();
  });

  it('sends the player back to Ruang Tunggu when the server view is still waiting', async () => {
    mockedUseStream.mockReturnValue({
      snapshot: { view: baseView({ phase: 'waiting', seats: [] }), receivedAt: Date.now() },
      streamConnected: true,
    });
    render(<GameRoute />);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/room/7K2P/waiting'));
  });
});
