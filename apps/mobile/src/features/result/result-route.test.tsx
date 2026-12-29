import type { CardId, GameView, MatchScore, PublicSeatView } from '@ceki/engine';
import type { ServerView } from '@ceki/shared';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';

import ResultRoute from '../../../app/result/[code]';
import { id } from '../../i18n/id';
import { useServerViewStream } from '../../sse/use-server-view-stream';
import { useApp } from '../../state/app-context';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => ({ code: '7K2P' }),
}));
jest.mock('../../sse/use-server-view-stream', () => ({ useServerViewStream: jest.fn() }));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));

const mockedUseApp = jest.mocked(useApp);
const mockedUseStream = jest.mocked(useServerViewStream);

function card(value: string): CardId { return value as CardId; }
function score(seat: number, total: number, overrides: Partial<MatchScore> = {}): MatchScore {
  return { seat, combo: 0, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total, groupedHand: [], unmatchedHand: [], trapCards: [], ...overrides };
}
function player(seat: number, name: string): PublicSeatView {
  return { seat, playerId: `p${seat}`, name, handCount: 0, table: [], ceki: false, hand: [] };
}
function serverView(finished: boolean, phase: ServerView['phase'] = 'results'): ServerView {
  const game: GameView = {
    phase: 'in_game',
    viewer: { seat: 0, playerId: 'p0' },
    status: finished ? 'finished' : 'active',
    players: [player(0, 'Ayu'), player(1, 'Rina'), player(2, 'Budi')],
    match: {
      matchIndex: 1,
      status: 'ended',
      endReason: 'ceki',
      endSeat: 0,
      finisher: card('9c'),
      deckCount: 10,
      discard: [card('9c')],
      turn: { number: 4, seat: 0, phase: 'arrange' },
      scores: [score(0, 10, { combo: 5, finisher: 5 }), score(1, 0), score(2, 0)],
    },
    totals: finished ? { 0: 104, 1: 50, 2: 40 } : { 0: 34, 1: 50, 2: 40 },
    reachedAt: { 0: 1, 1: 1, 2: 1 },
    totalsPrev: { 0: 24, 1: 50, 2: 40 },
    overtaken: [],
    winnerSeat: finished ? 0 : null,
  };
  return {
    phase,
    roomCode: '7K2P',
    viewerSeat: 0,
    seats: [
      { seat: 0, playerId: 'p0', name: 'Ayu', ready: true, readyNext: false, connected: true, controller: 'human' },
      { seat: 1, playerId: 'p1', name: 'Rina', ready: true, readyNext: false, connected: true, controller: 'human' },
      { seat: 2, playerId: 'p2', name: 'Budi', ready: true, readyNext: false, connected: true, controller: 'human' },
    ],
    countdownEndsAt: null,
    turnDeadlineAt: null,
    serverTime: '2026-12-29T00:00:00.000Z',
    game,
  };
}

function mockContext(overrides: { readyNext?: jest.Mock; leaveRoom?: jest.Mock } = {}) {
  const readyNext = overrides.readyNext ?? jest.fn(async () => undefined);
  const leaveRoom = overrides.leaveRoom ?? jest.fn(async () => undefined);
  mockedUseApp.mockReturnValue({
    api: { readyNext, leaveRoom, events: jest.fn() },
    session: { token: 'token', user: { id: 'u1', kind: 'guest', guestId: 'g1', displayName: 'Ayu', email: null, avatarUrl: null } },
    retryConnection: async () => undefined,
    runApi: async <T,>(operation: () => Promise<T>) => operation(),
  } as unknown as ReturnType<typeof useApp>);
  return { readyNext, leaveRoom };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('result route', () => {
  it('sends Siap Lanjut and then shows waiting for other players', async () => {
    const { readyNext } = mockContext();
    mockedUseStream.mockReturnValue({
      snapshot: { view: serverView(false), receivedAt: Date.now() },
      streamConnected: true,
    });
    render(<ResultRoute />);

    expect(screen.getByText(id.result.leaderTitle('Rina'))).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: id.result.readyNext }));
    await waitFor(() => expect(readyNext).toHaveBeenCalledWith('token'));
    await waitFor(() => expect(screen.getByRole('button', { name: id.result.waitingOthers })).toBeTruthy());
    expect(screen.getByLabelText(id.result.readySeatA11y('Ayu', id.result.ready))).toBeTruthy();
  });

  it('shows the champion screen and leaves the room from the exit confirmation', async () => {
    const { leaveRoom } = mockContext();
    mockedUseStream.mockReturnValue({
      snapshot: { view: serverView(true), receivedAt: Date.now() },
      streamConnected: true,
    });
    render(<ResultRoute />);

    expect(screen.getByText(id.result.championTitle('Ayu'))).toBeTruthy();
    expect(screen.queryByText(id.result.readyNext)).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: id.result.exitFinished }));
    expect(screen.getByText(id.result.exitTitle)).toBeTruthy();
    const confirmButtons = screen.getAllByRole('button', { name: id.result.exitConfirm });
    fireEvent.press(confirmButtons[confirmButtons.length - 1]!);
    await waitFor(() => expect(leaveRoom).toHaveBeenCalledWith('token'));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/menu'));
  });

  it('returns to the game route when the next match starts', async () => {
    mockContext();
    mockedUseStream.mockReturnValue({
      snapshot: { view: serverView(false, 'playing'), receivedAt: Date.now() },
      streamConnected: true,
    });
    render(<ResultRoute />);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/game/7K2P'));
  });
});
