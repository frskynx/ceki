import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { LobbyView, PublicLobbyPlayerView } from '../../shared/types.js';
import { Lobby } from './Lobby.js';
import { id } from '../i18n/id.js';

const players: PublicLobbyPlayerView[] = [
  { playerId: 'player-1', name: '<b>x</b>', ready: true, connected: true },
  { playerId: 'player-2', name: 'Ayu', ready: true, connected: true },
  { playerId: 'player-3', name: 'Budi', ready: true, connected: true },
];

function renderLobby(isHost: boolean, playerId: string | null): string {
  const view: LobbyView = {
    phase: 'lobby',
    viewer: { seat: null, playerId, isHost },
    players,
    notice: null,
  };
  return renderToStaticMarkup(createElement(Lobby, { view }));
}

describe('Lobby', () => {
  it('shows the start control to a host who has no player seat', () => {
    const markup = renderLobby(true, null);
    expect(markup).toContain(id.lobby.startButton);
    expect(markup).not.toContain('disabled=""');
    expect(markup).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(markup).not.toContain('<b>x</b>');
  });

  it('shows a kick action for every player to the host', () => {
    const markup = renderLobby(true, 'player-1');
    expect(markup.match(/class="button button--quiet kick-button"/gu)).toHaveLength(players.length);
  });

  it('does not expose host controls to a non-host player', () => {
    const markup = renderLobby(false, 'player-1');
    expect(markup).not.toContain(id.lobby.hostTitle);
    expect(markup).not.toContain(id.lobby.startButton);
  });
});
