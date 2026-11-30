import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOBBY_DISCONNECT_MS, MAX_PLAYERS } from '../shared/constants.js';
import { LobbyManager } from './lobby.js';

let lobby: LobbyManager | undefined;

afterEach(() => {
  lobby?.close();
  lobby = undefined;
  vi.useRealTimers();
});

describe('LobbyManager', () => {
  it('normalizes names, deduplicates sessions, enforces uniqueness and room size', () => {
    let nextId = 0;
    lobby = new LobbyManager({ createPlayerId: () => String(nextId++).padStart(8, '0') });

    const first = lobby.join('session-a', '  Budi  ');
    expect(first).toMatchObject({ ok: true, value: { name: 'Budi' } });
    expect(lobby.join('session-a', 'Different')).toMatchObject({ ok: true, value: { name: 'Budi' } });
    expect(lobby.join('session-b', 'budi')).toEqual({ ok: false, error: 'name_taken' });
    expect(lobby.join('session-b', '   ')).toEqual({ ok: false, error: 'invalid_name' });

    for (let index = 1; index < MAX_PLAYERS; index += 1) {
      expect(lobby.join(`session-${index}`, `Pemain ${index}`).ok).toBe(true);
    }
    expect(lobby.join('session-extra', 'Ekstra')).toEqual({ ok: false, error: 'room_full' });
    expect(lobby.getPlayers()).toHaveLength(MAX_PLAYERS);
  });

  it('accepts 20 Unicode characters and rejects controls or overlong names', () => {
    lobby = new LobbyManager();

    expect(lobby.join('session-a', '12345678901234567890').ok).toBe(true);
    expect(lobby.join('session-b', '123456789012345678901')).toEqual({ ok: false, error: 'invalid_name' });
    expect(lobby.join('session-c', 'Nama\u0000buruk')).toEqual({ ok: false, error: 'invalid_name' });
  });

  it('keeps a player who reconnects before the disconnect deadline', () => {
    vi.useFakeTimers();
    lobby = new LobbyManager();
    lobby.join('session-a', 'Ayu');
    lobby.setConnected('session-a', true);
    lobby.setConnected('session-a', false);
    vi.advanceTimersByTime(LOBBY_DISCONNECT_MS - 1);
    lobby.setConnected('session-a', true);
    vi.advanceTimersByTime(LOBBY_DISCONNECT_MS * 2);

    expect(lobby.getPlayers()).toMatchObject([{ name: 'Ayu', connected: true, ready: false }]);
  });

  it('removes disconnected lobby players after the configured timeout, but never times a game', () => {
    vi.useFakeTimers();
    lobby = new LobbyManager();
    lobby.join('session-a', 'Ayu');
    vi.advanceTimersByTime(LOBBY_DISCONNECT_MS);
    expect(lobby.getPlayers()).toHaveLength(0);

    lobby.join('session-b', 'Budi');
    lobby.startGame();
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(lobby.getPlayers()).toHaveLength(1);
  });
});
