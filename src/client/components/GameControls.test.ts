import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { GameStatus, GameView, PublicSeatView } from '../../shared/types.js';
import { id } from '../i18n/id.js';
import { GameControls } from './GameControls.js';

function makePlayer(seat: number, connected = true, released = false): PublicSeatView {
  return {
    seat,
    playerId: `player-${seat}`,
    name: `Pemain ${seat + 1}`,
    released,
    connected,
    handCount: 1,
    hand: ['2s'],
    table: [],
    pending: [],
    ceki: false,
  };
}

function makeView(options: {
  host?: boolean;
  viewerSeat?: number | null;
  status?: GameStatus;
  matchStatus?: 'running' | 'ended';
  phase?: 'draw' | 'arrange';
  turnSeat?: number;
  disconnectedSeat?: number | null;
  releasedSeat?: number | null;
} = {}): GameView {
  const players = [
    makePlayer(0, options.disconnectedSeat !== 0 && options.releasedSeat !== 0, options.releasedSeat === 0),
    makePlayer(1, options.disconnectedSeat !== 1 && options.releasedSeat !== 1, options.releasedSeat === 1),
    makePlayer(2, options.disconnectedSeat !== 2 && options.releasedSeat !== 2, options.releasedSeat === 2),
  ];
  return {
    phase: 'in_game',
    viewer: {
      seat: options.viewerSeat === undefined ? 0 : options.viewerSeat,
      playerId: options.viewerSeat === null ? null : 'player-0',
      isHost: options.host ?? false,
    },
    status: options.status ?? 'active',
    players,
    match: {
      matchIndex: 1,
      status: options.matchStatus ?? 'running',
      endReason: options.matchStatus === 'ended' ? 'ceki' : null,
      endSeat: options.matchStatus === 'ended' ? 0 : null,
      finisher: options.matchStatus === 'ended' ? '9c' : null,
      deckCount: 20,
      discard: [],
      turn: { number: 1, seat: options.turnSeat ?? 1, phase: options.phase ?? 'draw' },
      scores: options.matchStatus === 'ended' ? [] : null,
    },
    totals: { 0: 0, 1: 0, 2: 0 },
    reachedAt: { 0: 0, 1: 0, 2: 0 },
    totalsPrev: { 0: 0, 1: 0, 2: 0 },
    overtaken: [],
    winnerSeat: options.status === 'finished' ? 0 : null,
  };
}

function render(view: GameView): string {
  return renderToStaticMarkup(createElement(GameControls, { view }));
}

describe('GameControls', () => {
  it('offers host skip, release, and cancel controls with the right turn gating', () => {
    const markup = render(makeView({ host: true, disconnectedSeat: 2 }));
    expect(markup).toContain(id.game.skipTurnButton);
    expect(markup).toContain(id.game.releaseSeatButton('Pemain 3'));
    expect(markup).toContain(id.game.cancelGameButton);
    expect(markup).not.toContain('disabled=""');

    const arrange = render(makeView({ host: true, phase: 'arrange' }));
    expect(arrange).toContain('disabled=""');
    const ownTurn = render(makeView({ host: true, turnSeat: 0 }));
    expect(ownTurn).toContain('disabled=""');
  });

  it('lets an unseated session claim a released seat without exposing host actions', () => {
    const markup = render(makeView({ viewerSeat: null, releasedSeat: 1 }));
    expect(markup).toContain(id.game.claimSeatButton('Pemain 2'));
    expect(markup).not.toContain(id.game.cancelGameButton);
    expect(markup).not.toContain(id.game.skipTurnButton);
  });

  it('keeps host controls hidden from seated non-host players', () => {
    const markup = render(makeView({ host: false }));
    expect(markup).toBe('');
  });

  it('shows next match only to the host and returns finished or cancelled games to the lobby', () => {
    const result = makeView({ host: true, matchStatus: 'ended' });
    const hostResult = render(result);
    expect(hostResult).toContain(id.game.nextMatchButton);
    expect(hostResult).toContain(id.game.cancelGameButton);
    expect(hostResult).not.toContain(id.game.backToLobbyButton);

    const guestResult = render(makeView({ host: false, matchStatus: 'ended' }));
    expect(guestResult).not.toContain(id.game.nextMatchButton);
    expect(guestResult).toContain(id.game.waitingForNextMatch);

    const finished = render(makeView({ host: true, status: 'finished', matchStatus: 'ended' }));
    expect(finished).toContain(id.game.backToLobbyButton);
    expect(finished).not.toContain(id.game.nextMatchButton);

    const cancelled = render(makeView({ host: true, status: 'cancelled' }));
    expect(cancelled).toContain(id.game.backToLobbyButton);
  });
});
