import type { HistoryGame, HistoryItem, UserView } from '@ceki/shared';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router, useLocalSearchParams } from 'expo-router';

import HistoryDetailRoute from '../../../app/history/[gameId]';
import HistoryRoute from '../../../app/history/index';
import { ApiError } from '../../api/client';
import { id } from '../../i18n/id';
import { useApp } from '../../state/app-context';
import { finishedLocalAiRecord } from './history-fixture';
import { localHistoryDetail } from './local-history';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));

const mockedUseApp = jest.mocked(useApp);
const mockedParams = jest.mocked(useLocalSearchParams);

const guest: UserView = {
  id: 'guest-1',
  kind: 'guest',
  guestId: 'guest-id',
  displayName: 'Tamu Lokal',
  email: null,
  avatarUrl: null,
};

const serverItem: HistoryItem = {
  gameId: 'room-game-1',
  position: 2,
  playerName: 'Ayu',
  coPlayers: ['Rina', 'Budi'],
  endedAt: '2026-12-28T10:00:00.000Z',
  source: 'custom_room',
};

const localEntry = {
  schemaVersion: 1 as const,
  endedAt: '2026-12-29T05:00:00.000Z',
  record: finishedLocalAiRecord(),
};

const localDetail = localHistoryDetail(localEntry);
if (localDetail === null) throw new Error('Invalid local fixture.');

function mockContext(overrides: {
  history?: jest.Mock;
  historyDetail?: jest.Mock;
  entries?: typeof localEntry[];
} = {}) {
  const history = overrides.history ?? jest.fn(async () => ({ items: [serverItem], nextCursor: null }));
  const historyDetail = overrides.historyDetail ?? jest.fn(async () => ({
    gameId: 'room-game-1',
    position: 2,
    winnerName: 'Rina',
    players: [{ seat: 0, name: 'Ayu' }, { seat: 1, name: 'Rina' }, { seat: 2, name: 'Budi' }],
    matches: [
      { matchIndex: 1, scores: [{ seat: 0, combo: 2, finisher: 0, unmatched: -1, trap: 0, explosion: 0, total: 1 }, { seat: 1, combo: 5, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total: 5 }, { seat: 2, combo: 0, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total: 0 }] },
      { matchIndex: 2, scores: [{ seat: 0, combo: 0, finisher: 0, unmatched: -3, trap: 0, explosion: 0, total: -3 }, { seat: 1, combo: 10, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total: 10 }, { seat: 2, combo: 1, finisher: 0, unmatched: 0, trap: 0, explosion: 0, total: 1 }] },
    ],
    endedAt: '2026-12-28T10:00:00.000Z',
    source: 'custom_room',
  } as HistoryGame));
  const entries = overrides.entries ?? [localEntry];
  mockedUseApp.mockReturnValue({
    api: { history, historyDetail } as unknown as ReturnType<typeof useApp>['api'],
    session: { token: 'token', user: guest },
    user: guest,
    runApi: async <T,>(operation: () => Promise<T>) => operation(),
    aiHistory: {
      read: async () => entries,
      save: async () => undefined,
    },
  } as unknown as ReturnType<typeof useApp>);
  return { history, historyDetail };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedParams.mockReturnValue({});
});

describe('history list', () => {
  it('merges Custom Room and local AI history with source labels and opens detail', async () => {
    mockContext();
    render(<HistoryRoute />);

    const localItem = await screen.findByRole('button', {
      name: /Posisi 1, Ayu, bersama Bot 1, Bot 2, Lawan AI/,
    });
    expect(screen.getByText(id.history.sourceCustomRoom)).toBeTruthy();
    expect(screen.getByText(id.history.sourceAiLocal)).toBeTruthy();
    expect(screen.getByText(id.history.position(2))).toBeTruthy();

    fireEvent.press(localItem);
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/history/[gameId]',
      params: { gameId: localEntry.record.gameId, source: 'ai_local' },
    });
  });

  it('still shows local AI history when the server history fails', async () => {
    mockContext({ history: jest.fn(async () => { throw new ApiError('network'); }) });
    render(<HistoryRoute />);

    await waitFor(() => expect(screen.getByText(id.history.serverLoadFailed)).toBeTruthy());
    expect(screen.getByText(id.history.sourceAiLocal)).toBeTruthy();
    expect(screen.getByRole('button', { name: id.common.retry })).toBeTruthy();
  });

  it('shows the empty state when neither source has finished games', async () => {
    mockContext({ history: jest.fn(async () => ({ items: [], nextCursor: null })), entries: [] });
    render(<HistoryRoute />);

    await waitFor(() => expect(screen.getByText(id.history.empty)).toBeTruthy());
  });
});

describe('history detail', () => {
  it('shows per-match score table for a Custom Room game', async () => {
    mockedParams.mockReturnValue({ gameId: 'room-game-1', source: 'custom_room' });
    const { historyDetail } = mockContext();
    render(<HistoryDetailRoute />);

    await waitFor(() => expect(historyDetail).toHaveBeenCalledWith('token', 'room-game-1'));
    await waitFor(() => expect(screen.getByText(id.history.winner('Rina'))).toBeTruthy());
    expect(screen.getByText(id.history.yourPosition(2))).toBeTruthy();
    expect(screen.getByLabelText(id.history.cellA11y(2, 'Ayu', '\u22123'))).toBeTruthy();
    expect(screen.getByText(id.history.matchNumber(1))).toBeTruthy();
  });

  it('derives per-match score table for a local AI game from the stored log', async () => {
    mockedParams.mockReturnValue({ gameId: localEntry.record.gameId, source: 'ai_local' });
    mockContext();
    render(<HistoryDetailRoute />);

    await waitFor(() => expect(screen.getByText(id.history.winner('Ayu'))).toBeTruthy());
    expect(screen.getByText(id.history.sourceAiLocal)).toBeTruthy();
    const firstMatch = localDetail.matches[0];
    const firstAyu = firstMatch?.scores.find((score) => score.seat === 0)?.total ?? 0;
    expect(screen.getByLabelText(
      id.history.cellA11y(1, 'Ayu', id.common.signedNumber(firstAyu)),
    )).toBeTruthy();
  });

  it('shows not found for an unknown local game', async () => {
    mockedParams.mockReturnValue({ gameId: 'missing', source: 'ai_local' });
    mockContext();
    render(<HistoryDetailRoute />);
    await waitFor(() => expect(screen.getByText(id.history.notFound)).toBeTruthy());
  });
});
