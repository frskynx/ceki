import { reduceGame, type GameRecord } from '@ceki/engine';
import { render, screen, waitFor } from '@testing-library/react-native';
import { jest } from '@jest/globals';

import LocalAiGameRoute from '../../../app/ai-game';
import { id } from '../../i18n/id';
import { useApp } from '../../state/app-context';
import { finishedLocalAiRecord } from '../history/history-fixture';
import { createLocalAiSession } from './local-game';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: () => ({ players: '3' }),
}));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => undefined) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('./random', () => ({ createSecureRandomIndex: () => () => 0 }));
jest.mock('./local-game', () => {
  const actual = jest.requireActual('./local-game') as typeof import('./local-game');
  return { ...actual, createLocalAiSession: jest.fn() };
});

const mockedUseApp = jest.mocked(useApp);
const mockedCreate = jest.mocked(createLocalAiSession);

const record = finishedLocalAiRecord();
const replay = reduceGame(record);
if (!replay.ok) throw new Error(replay.error);
const finishedSession = { record, state: replay.value };

beforeEach(() => {
  jest.clearAllMocks();
  mockedCreate.mockReturnValue({ ok: true, value: finishedSession });
  mockedUseApp.mockReturnValue({
    session: {
      token: 'token',
      user: { id: 'guest-1', kind: 'guest', guestId: 'guest-id', displayName: 'Ayu', email: null, avatarUrl: null },
    },
    preferences: { haptics: false },
    setHaptics: jest.fn(async () => undefined),
    aiHistory: { read: jest.fn(async () => []), save: jest.fn(async () => undefined) },
  } as unknown as ReturnType<typeof useApp>);
});

describe('local AI finished game', () => {
  it('shows the full result screen and stores the event log in local history', async () => {
    const save = jest.fn(async (identity: string, savedRecord: GameRecord, endedAt: string) => {
      void identity;
      void savedRecord;
      void endedAt;
      return undefined;
    });
    mockedUseApp.mockReturnValue({
      ...mockedUseApp(),
      aiHistory: { read: jest.fn(async () => []), save },
    } as unknown as ReturnType<typeof useApp>);

    render(<LocalAiGameRoute />);

    expect(screen.getByTestId('local-result')).toBeTruthy();
    expect(screen.getByText(id.result.championTitle('Ayu'))).toBeTruthy();
    expect(screen.getAllByText(id.result.tabSummary).length).toBeGreaterThan(0);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save).toHaveBeenCalledWith('guest:guest-id', expect.objectContaining({ gameId: record.gameId }), expect.any(String));
  });
});
