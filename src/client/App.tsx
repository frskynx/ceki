import { useEffect } from 'react';
import { GameTable } from './components/GameTable.js';
import { Lobby } from './components/Lobby.js';
import { useServerView } from './hooks/useServerView.js';
import { clearActiveGameKey } from './hand-order.js';
import { id } from './i18n/id.js';

export function App() {
  const { view, connection } = useServerView();
  useEffect(() => {
    if (view?.phase !== 'lobby') return;
    try {
      clearActiveGameKey(window.sessionStorage);
    } catch {
      // Storage may be unavailable in a restricted browser context.
    }
  }, [view?.phase]);

  const connectionText = connection === 'connected'
    ? id.connection.connected
    : connection === 'reconnecting' ? id.connection.reconnecting : id.connection.connecting;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">{id.app.skipToContent}</a>
      <header className={`app-header${view?.phase === 'in_game' ? ' app-header--game' : ''}`}>
        <div className="header-inner">
          <a className="brand" href="/" aria-label={id.app.brand}>
            <span className="brand-mark" aria-hidden="true">C</span>
            <span className="brand-name">{id.app.brand}</span>
            <span className="brand-tagline">{id.app.tagline}</span>
          </a>
          <div className={`connection-indicator connection-indicator--${connection}`} role="status">
            <span className="connection-dot" aria-hidden="true" />
            <span>{connectionText}</span>
          </div>
        </div>
      </header>

      {connection === 'reconnecting' && (
        <div className="reconnect-banner" role="status" aria-live="polite">
          {id.connection.reconnecting}
        </div>
      )}

      <main className={`page-wrap${view?.phase === 'in_game' ? ' page-wrap--game' : ''}`} id="main" tabIndex={-1}>
        {view === null ? (
          <section className="loading-panel panel" role="status">
            <span className="loading-mark" aria-hidden="true">♣</span>
            <p>{id.connection.waiting}</p>
          </section>
        ) : view.phase === 'lobby' ? (
          <>
            <section className="welcome-panel">
              <div className="welcome-copy">
                <p className="section-kicker">{id.app.eyebrow}</p>
                <h1>{id.app.title}</h1>
                <p>{id.app.description}</p>
                {view.viewer.isHost && <span className="host-badge">{id.app.hostBadge}</span>}
              </div>
              <div className="card-stack" aria-hidden="true">
                <span className="decorative-card decorative-card--back" />
                <span className="decorative-card decorative-card--middle" />
                <span className="decorative-card decorative-card--front"><span>C</span></span>
                <span className="decorative-spark decorative-spark--one">✦</span>
                <span className="decorative-spark decorative-spark--two">✦</span>
              </div>
            </section>
            <Lobby view={view} />
          </>
        ) : (
          <GameTable view={view} />
        )}
      </main>
    </div>
  );
}
