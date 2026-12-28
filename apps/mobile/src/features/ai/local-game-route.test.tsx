import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import type { ReactNode } from 'react';

import LocalAiGameRoute from '../../../app/ai-game';
import { id } from '../../i18n/id';
import { useApp } from '../../state/app-context';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: () => ({ players: '3' }),
}));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => undefined) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('./random', () => ({ createSecureRandomIndex: () => () => 0 }));
jest.mock('react-native-gesture-handler', () => {
  const chain = () => {
    const gesture: Record<string, () => unknown> = {};
    for (const method of ['activateAfterLongPress', 'minDistance', 'runOnJS', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) {
      gesture[method] = () => gesture;
    }
    return gesture;
  };
  return {
    Gesture: { Pan: () => chain() },
    GestureDetector: ({ children }: { children: ReactNode }) => children,
    GestureHandlerRootView: ({ children }: { children: ReactNode }) => children,
  };
});

const mockedUseApp = jest.mocked(useApp);

beforeEach(() => {
  mockedUseApp.mockReturnValue({
    session: null,
    preferences: { haptics: false },
    setHaptics: jest.fn(async () => undefined),
  } as unknown as ReturnType<typeof useApp>);
});

describe('local AI game route', () => {
  it('starts a 3-player practice table with bot seats, no timer, and local settings', async () => {
    render(<LocalAiGameRoute />);

    expect(screen.getByTestId('game-screen')).toBeTruthy();
    expect(screen.getAllByText(id.ai.botName(1)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(id.ai.botName(2)).length).toBeGreaterThan(0);
    expect(screen.queryByLabelText(/^Sisa waktu giliran/)).toBeNull();

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: id.game.settings }));
      await Promise.resolve();
    });
    const settings = screen.getByTestId('game-settings');
    expect(settings).toBeTruthy();
    expect(screen.getByText(id.ai.localModeLabel)).toBeTruthy();
    expect(screen.getByText(id.ai.localModeValue)).toBeTruthy();
  });

  it('draws from Deck through the local engine and opens Sheet Susun', async () => {
    render(<LocalAiGameRoute />);

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: /^Deck \d+ kartu\. Ambil dari Deck$/ }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByTestId('sheet-susun')).toBeTruthy();
  });
});
