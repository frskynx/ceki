import { randomBytes } from 'node:crypto';
import { LOBBY_DISCONNECT_MS, MAX_PLAYERS } from '../shared/constants.js';
import type { GamePlayer, LobbyPlayerState } from '../shared/types.js';
import { normalizePlayerName } from './validation.js';

export type LobbyError = 'invalid_name' | 'name_taken' | 'room_full' | 'game_in_progress' | 'not_in_lobby' | 'bad_request';
export type LobbyResult<T> = { ok: true; value: T } | { ok: false; error: LobbyError };

interface LobbyOptions {
  now?: () => number;
  disconnectMs?: number;
  createPlayerId?: () => string;
  onChange?: () => void;
}

export class LobbyManager {
  private players: LobbyPlayerState[] = [];
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly now: () => number;
  private readonly disconnectMs: number;
  private readonly createPlayerId: () => string;
  private readonly onChange: () => void;
  private phase: 'lobby' | 'in_game' = 'lobby';

  constructor(options: LobbyOptions = {}) {
    this.now = options.now ?? Date.now;
    this.disconnectMs = options.disconnectMs ?? LOBBY_DISCONNECT_MS;
    this.createPlayerId = options.createPlayerId ?? (() => randomBytes(4).toString('hex'));
    this.onChange = options.onChange ?? (() => undefined);
  }

  get currentPhase(): 'lobby' | 'in_game' {
    return this.phase;
  }

  getPlayers(): LobbyPlayerState[] {
    return this.players.map((player) => ({ ...player }));
  }

  findBySession(sessionId: string): LobbyPlayerState | undefined {
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    return player === undefined ? undefined : { ...player };
  }

  join(sessionId: string, rawName: unknown): LobbyResult<LobbyPlayerState> {
    if (this.phase !== 'lobby') return { ok: false, error: 'game_in_progress' };
    const existing = this.players.find((player) => player.sessionId === sessionId);
    if (existing !== undefined) return { ok: true, value: { ...existing } };

    const name = normalizePlayerName(rawName);
    if (name === null) return { ok: false, error: 'invalid_name' };
    const key = name.toLowerCase();
    if (this.players.some((player) => player.name.toLowerCase() === key)) {
      return { ok: false, error: 'name_taken' };
    }
    if (this.players.length >= MAX_PLAYERS) return { ok: false, error: 'room_full' };

    let playerId = this.createPlayerId();
    while (this.players.some((player) => player.playerId === playerId)) playerId = this.createPlayerId();
    const player: LobbyPlayerState = {
      playerId,
      sessionId,
      name,
      ready: false,
      connected: false,
      disconnectedAt: this.now(),
    };
    this.players.push(player);
    this.scheduleRemoval(sessionId);
    this.onChange();
    return { ok: true, value: { ...player } };
  }

  leave(sessionId: string): LobbyResult<null> {
    if (this.phase !== 'lobby') return { ok: false, error: 'game_in_progress' };
    const index = this.players.findIndex((player) => player.sessionId === sessionId);
    if (index < 0) return { ok: false, error: 'not_in_lobby' };
    this.removeAt(index);
    this.onChange();
    return { ok: true, value: null };
  }

  setReady(sessionId: string, ready: boolean): LobbyResult<null> {
    if (this.phase !== 'lobby') return { ok: false, error: 'game_in_progress' };
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (player === undefined) return { ok: false, error: 'not_in_lobby' };
    if (player.ready !== ready) {
      player.ready = ready;
      this.onChange();
    }
    return { ok: true, value: null };
  }

  kick(playerId: string): LobbyResult<string> {
    if (this.phase !== 'lobby') return { ok: false, error: 'game_in_progress' };
    const index = this.players.findIndex((player) => player.playerId === playerId);
    if (index < 0) return { ok: false, error: 'not_in_lobby' };
    const sessionId = this.players[index]!.sessionId;
    this.removeAt(index);
    this.onChange();
    return { ok: true, value: sessionId };
  }

  setConnected(sessionId: string, connected: boolean): void {
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (player === undefined || player.connected === connected) return;
    player.connected = connected;
    player.disconnectedAt = connected ? null : this.now();
    this.clearTimer(sessionId);
    if (!connected && this.phase === 'lobby') this.scheduleRemoval(sessionId);
    this.onChange();
  }

  startGame(): void {
    this.phase = 'in_game';
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this.onChange();
  }

  returnToLobby(players: readonly GamePlayer[], connectedSessionIds: ReadonlySet<string>): void {
    this.phase = 'lobby';
    this.players = players
      .filter(({ sessionId }) => connectedSessionIds.has(sessionId))
      .map(({ playerId, sessionId, name }) => ({
        playerId,
        sessionId,
        name,
        ready: false,
        connected: true,
        disconnectedAt: null,
      }));
    this.onChange();
  }

  allReady(): boolean {
    return this.players.length > 0 && this.players.every(({ ready }) => ready);
  }

  close(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  private scheduleRemoval(sessionId: string): void {
    this.clearTimer(sessionId);
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (player === undefined || player.connected || this.phase !== 'lobby') return;
    this.timers.set(sessionId, setTimeout(() => {
      this.timers.delete(sessionId);
      const current = this.players.find((candidate) => candidate.sessionId === sessionId);
      if (current === undefined || current.connected || this.phase !== 'lobby') return;
      const elapsed = this.now() - (current.disconnectedAt ?? this.now());
      if (elapsed >= this.disconnectMs) {
        this.removeAt(this.players.indexOf(current));
        this.onChange();
      } else {
        this.scheduleRemoval(sessionId);
      }
    }, this.disconnectMs));
  }

  private clearTimer(sessionId: string): void {
    const timer = this.timers.get(sessionId);
    if (timer !== undefined) clearTimeout(timer);
    this.timers.delete(sessionId);
  }

  private removeAt(index: number): void {
    const player = this.players[index];
    if (player === undefined) return;
    this.clearTimer(player.sessionId);
    this.players.splice(index, 1);
  }
}
