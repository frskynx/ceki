import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';
import type { UserView } from '@ceki/shared';

import SettingsRoute from '../../../app/settings';
import { ApiError } from '../../api/client';
import { id, messageForApiError } from '../../i18n/id';
import { useApp } from '../../state/app-context';
import { motion } from '../../theme/tokens';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));

const mockedUseApp = jest.mocked(useApp);

const guest: UserView = {
  id: 'guest-1',
  kind: 'guest',
  guestId: 'guest-id',
  displayName: 'Tamu Lokal',
  email: null,
  avatarUrl: null,
};

const google: UserView = {
  id: 'google-1',
  kind: 'google',
  guestId: null,
  displayName: 'Ayu',
  email: 'ayu@example.test',
  avatarUrl: null,
};

function renderSettings(user: UserView, overrides: Partial<ReturnType<typeof useApp>> = {}) {
  const context = {
    user,
    preferences: { haptics: true },
    setHaptics: jest.fn(async () => undefined),
    updateDisplayName: jest.fn(async () => undefined),
    logout: jest.fn(async () => undefined),
    ...overrides,
  } as ReturnType<typeof useApp>;
  mockedUseApp.mockReturnValue(context);
  return { context, ...render(<SettingsRoute />) };
}

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

describe('settings', () => {
  it('auto-saves a name and shows the server collision error', async () => {
    jest.useFakeTimers();
    const updateDisplayName = jest.fn(async () => {
      throw new ApiError('name_taken');
    });
    renderSettings(guest, { updateDisplayName });

    fireEvent.changeText(screen.getByLabelText(id.settings.displayName), 'Nama Baru');
    expect(updateDisplayName).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(motion.preferenceDebounce);
      await Promise.resolve();
    });

    expect(updateDisplayName).toHaveBeenCalledWith('Nama Baru');
    expect(screen.getByText(messageForApiError('name_taken'))).toBeTruthy();
  });

  it('keeps guest Google sign-in and haptics controls available', () => {
    const setHaptics = jest.fn(async () => undefined);
    renderSettings(guest, { setHaptics });

    fireEvent.press(screen.getByRole('button', { name: id.menu.signIn }));
    fireEvent(screen.getByRole('switch', { name: id.settings.haptics }), 'valueChange', false);

    expect(router.push).toHaveBeenCalledWith('/auth');
    expect(setHaptics).toHaveBeenCalledWith(false);
  });

  it('offers logout for Google and asks before exiting the app', async () => {
    const logout = jest.fn(async () => undefined);
    renderSettings(google, { logout });

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: id.settings.logout }));
      await Promise.resolve();
    });
    expect(logout).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByRole('button', { name: id.settings.exit }));
    expect(screen.getByText(id.settings.exitTitle)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: id.common.cancel }));
    expect(screen.queryByText(id.settings.exitTitle)).toBeNull();
  });
});
