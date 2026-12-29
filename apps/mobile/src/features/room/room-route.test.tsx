import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { router } from 'expo-router';
import type { UserView } from '@ceki/shared';

import RoomRoute from '../../../app/room';
import { ApiError } from '../../api/client';
import { id, messageForApiError } from '../../i18n/id';
import { useApp } from '../../state/app-context';

jest.mock('expo-router', () => ({ router: { replace: jest.fn(), back: jest.fn() } }));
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

function renderRoom(overrides: { createRoom?: () => Promise<string>; joinRoom?: (token: string, code: string, name: string) => Promise<string> } = {}) {
  const createRoom = jest.fn(overrides.createRoom ?? (async () => 'AB12'));
  const joinRoom = jest.fn(overrides.joinRoom ?? (async () => '7K2P'));
  const context: ReturnType<typeof useApp> = {
    api: { createRoom, joinRoom } as unknown as ReturnType<typeof useApp>['api'],
    session: { token: 'guest-session', user: guest },
    user: guest,
    initialized: true,
    connected: true,
    lastError: null,
    preferences: { haptics: true },
    retryConnection: async () => undefined,
    runApi: <T,>(operation: () => Promise<T>) => operation(),
    loginGoogle: async () => undefined,
    logout: async () => undefined,
    updateDisplayName: async () => undefined,
    setHaptics: async () => undefined,
    aiHistory: { read: async () => [], save: async () => undefined },
  };
  mockedUseApp.mockReturnValue(context);
  render(<RoomRoute />);
  return { createRoom, joinRoom };
}

describe('custom room form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a room for the active guest and opens its waiting room', async () => {
    const { createRoom } = renderRoom();

    fireEvent.press(screen.getByRole('button', { name: id.room.create }));

    await waitFor(() => expect(createRoom).toHaveBeenCalledWith('guest-session', 'Tamu Lokal'));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/room/AB12/waiting'));
  });

  it('normalizes a join code and shows server errors without losing the form', async () => {
    const { joinRoom } = renderRoom({ joinRoom: async () => { throw new ApiError('room_full'); } });

    fireEvent.changeText(screen.getByLabelText(id.room.code), ' 7k2p ');
    fireEvent.press(screen.getByRole('button', { name: id.room.join }));

    await waitFor(() => expect(joinRoom).toHaveBeenCalledWith('guest-session', '7K2P', 'Tamu Lokal'));
    expect(await screen.findByText(messageForApiError('room_full'))).toBeTruthy();
  });

  it('rejects an incomplete code locally without sending a request', async () => {
    const { joinRoom } = renderRoom();

    fireEvent.changeText(screen.getByLabelText(id.room.code), '7K2');
    fireEvent.press(screen.getByRole('button', { name: id.room.join }));

    expect(await screen.findByText(messageForApiError('invalid_room_code'))).toBeTruthy();
    expect(joinRoom).not.toHaveBeenCalled();
  });
});
