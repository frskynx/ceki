import { useState } from 'react';
import type { GameView } from '../../shared/types.js';
import { ApiError, post } from '../api.js';
import { id, messageForErrorCode } from '../i18n/id.js';

interface GameControlsProps {
  view: GameView;
}

interface ActionError {
  action: string;
  message: string;
}

export function GameControls({ view }: GameControlsProps) {
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<ActionError | null>(null);
  const match = view.match;
  const canSkip = view.status === 'active' && match?.status === 'running' &&
    match.turn.phase === 'draw' && match.turn.seat !== view.viewer.seat;
  const disconnectedSeats = view.players.filter((player) => !player.connected && !player.released);
  const claimableSeats = view.status === 'active' && view.viewer.seat === null
    ? view.players.filter((player) => player.released)
    : [];
  const isHost = view.viewer.isHost;
  const isActiveHost = isHost && view.status === 'active';
  const isFinishedHost = isHost && view.status !== 'active';
  const waitingForHost = !isHost && (
    view.status !== 'active' || (view.status === 'active' && match?.status === 'ended')
  );

  if (!isHost && claimableSeats.length === 0 && !waitingForHost) return null;

  async function runAction(action: string, path: string, payload?: object): Promise<void> {
    setPendingAction(action);
    setActionError(null);
    try {
      await post(path, payload);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : 'unknown';
      setActionError({ action, message: messageForErrorCode(code) });
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <section className="game-management panel" aria-labelledby="game-management-title">
      <header className="game-panel-heading">
        <div>
          <p className="section-kicker">{id.game.hostTitle}</p>
          <h2 id="game-management-title">{id.game.managementTitle}</h2>
        </div>
      </header>

      <div className="game-management-grid">
        {isActiveHost && (
          <>
            {match?.status === 'running' && (
              <div className="game-management-block">
                <button
                  className="button button--secondary"
                  type="button"
                  disabled={!canSkip || pendingAction !== null}
                  onClick={() => void runAction('skip', '/api/host/skip')}
                >
                  {id.game.skipTurnButton}
                </button>
                <p className="game-management-help">{id.game.skipTurnHelp}</p>
              </div>
            )}

            <div className="game-management-block">
              <h3>{id.game.disconnectedSeatsTitle}</h3>
              {disconnectedSeats.length === 0 ? (
                <p className="game-management-help">{id.game.noDisconnectedSeats}</p>
              ) : (
                <ul className="game-management-seat-list">
                  {disconnectedSeats.map((player) => {
                    const action = `release-${player.seat}`;
                    return (
                      <li key={player.seat}>
                        <span>{player.name}</span>
                        <button
                          className="button button--quiet"
                          type="button"
                          disabled={pendingAction !== null}
                          onClick={() => void runAction(action, '/api/host/release-seat', { seat: player.seat })}
                        >
                          {id.game.releaseSeatButton(player.name)}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {match?.status === 'ended' && (
              <div className="game-management-block">
                <button
                  className="button button--primary"
                  type="button"
                  disabled={pendingAction !== null}
                  onClick={() => void runAction('next-match', '/api/game/next-match')}
                >
                  {id.game.nextMatchButton}
                </button>
              </div>
            )}

            <div className="game-management-block">
              <button
                className="button button--danger"
                type="button"
                disabled={pendingAction !== null}
                onClick={() => void runAction('cancel', '/api/host/cancel')}
              >
                {id.game.cancelGameButton}
              </button>
            </div>
          </>
        )}

        {isFinishedHost && (
          <div className="game-management-block">
            <button
              className="button button--primary"
              type="button"
              disabled={pendingAction !== null}
              onClick={() => void runAction('back-to-lobby', '/api/game/back-to-lobby')}
            >
              {id.game.backToLobbyButton}
            </button>
          </div>
        )}

        {claimableSeats.length > 0 && (
          <div className="game-management-block">
            <h3>{id.game.claimableSeatsTitle}</h3>
            <ul className="game-management-seat-list">
              {claimableSeats.map((player) => (
                <li key={player.seat}>
                  <span>{player.name}</span>
                  <button
                    className="button button--secondary"
                    type="button"
                    disabled={pendingAction !== null}
                    onClick={() => void runAction(`claim-${player.seat}`, '/api/game/claim-seat', { seat: player.seat })}
                  >
                    {id.game.claimSeatButton(player.name)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {waitingForHost && (
          <p className="game-management-waiting" role="status">
            {view.status === 'cancelled'
              ? id.game.waitingAfterCancellation
              : view.status === 'finished'
                ? id.game.waitingAfterGame
                : id.game.waitingForNextMatch}
          </p>
        )}
      </div>

      {actionError !== null && <p className="inline-error" role="alert">{actionError.message}</p>}
    </section>
  );
}
