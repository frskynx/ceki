
import { fireEvent, render, screen } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';
import type { UserView } from '@ceki/shared';

import MenuRoute from '../../../app/menu';
import { id } from '../../i18n/id';
import { useApp } from '../../state/app-context';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('../../state/app-context', () => ({ useApp: jest.fn() }));

const mockedUseApp = jest.mocked(useApp);

function makeUser(kind: UserView['kind']): UserView {
  return {
    id: `${kind}-id`,
    kind,
    guestId: kind === 'guest' ? 'guest-id' : null,
    displayName: kind === 'guest' ? 'Tamu Lokal' : 'Ayu',
    email: kind === 'google' ? 'ayu@example.test' : null,
    avatarUrl: null,
  };
}

function renderMenu(user: UserView | null = makeUser('guest')) {
  mockedUseApp.mockReturnValue({ user, connected: true } as ReturnType<typeof useApp>);
  return render(<MenuRoute />);
}

describe('main menu profile and options', () => {
  beforeEach(() => {
    jest.mocked(router.push).mockClear();
  });

  it('shows guest identity, Google sign-in, and the M10 menu entries', () => {
    renderMenu();

    expect(screen.getByText('Tamu Lokal')).toBeTruthy();
    expect(screen.getByText(id.menu.guestCaption)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: id.menu.signIn }));
    expect(router.push).toHaveBeenCalledWith('/auth');
    const aiEntry = screen.getByRole('button', { name: `${id.menu.ai}. ${id.menu.aiSubtitle}` });
    fireEvent.press(aiEntry);
    expect(router.push).toHaveBeenCalledWith('/ai');
    expect(screen.getByText(id.menu.publicPlay)).toBeTruthy();
    expect(screen.getByText(id.menu.room)).toBeTruthy();
    expect(screen.getByText(id.menu.history)).toBeTruthy();
    expect(screen.getByText(id.menu.settings)).toBeTruthy();
    expect(screen.queryByText(/online/i)).toBeNull();
  });

  it('shows the static public-play item as disabled', () => {
    renderMenu();

    const publicPlay = screen.getByRole('button', {
      name: `${id.menu.publicPlay}. ${id.menu.publicPlaySubtitle}`,
    });
    expect(publicPlay.props.accessibilityState).toEqual({ disabled: true });
    fireEvent.press(publicPlay);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('shows the Google account status and omits guest sign-in', () => {
    renderMenu(makeUser('google'));

    expect(screen.getByText('Ayu')).toBeTruthy();
    expect(screen.getByText('ayu@example.test')).toBeTruthy();
    expect(screen.getByText(id.menu.googleBadge)).toBeTruthy();
    expect(screen.queryByRole('button', { name: id.menu.signIn })).toBeNull();
  });
});
