import type { CardId } from '../../engine/cards.js';
import type { PublicSeatView } from '../../shared/types.js';
import { id } from '../i18n/id.js';
import { cardLabel, PlayingCard } from './PlayingCard.js';

interface GameSeatProps {
  player: PublicSeatView;
  total: number;
  isTurn: boolean;
}

function TableGroups({ groups, label }: { groups: readonly (readonly CardId[])[]; label: string }) {
  return (
    <div className="game-seat-table-area">
      <p className="game-seat-table-label">{label}</p>
      {groups.length === 0 ? (
        <span className="game-seat-empty">{id.game.emptyGroups}</span>
      ) : (
        <ul className="game-table-groups">
          {groups.map((group, index) => (
            <li className="game-table-group" key={`${group.join('-')}-${index}`} aria-label={id.game.groupNumber(index + 1)}>
              {group.map((card) => (
                <span className="game-table-card" key={card} role="img" aria-label={cardLabel(card)}>
                  <PlayingCard card={card} size="table" />
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GameSeat({ player, total, isTurn }: GameSeatProps) {
  return (
    <article
      className={`game-seat${isTurn ? ' game-seat--turn' : ''}`}
      aria-current={isTurn ? 'step' : undefined}
      aria-label={id.game.seatLabel(player.name)}
    >
      <header className="game-seat-heading">
        <div className="game-seat-person">
          <span className="game-seat-number" aria-hidden="true">{player.seat + 1}</span>
          <div className="game-seat-name-block">
            <h2>{player.name}</h2>
            {isTurn && <span className="game-status-badge game-status-badge--turn">{id.game.turnBadge}</span>}
          </div>
        </div>
        <div className="game-seat-statuses">
          <span className={`game-status-badge ${player.connected ? 'game-status-badge--connected' : 'game-status-badge--disconnected'}`}>
            {player.connected ? id.game.connected : id.game.disconnected}
          </span>
          {player.released && <span className="game-status-badge game-status-badge--released">{id.game.seatReleased}</span>}
          <span className={`game-status-badge ${player.ceki ? 'game-status-badge--ceki' : 'game-status-badge--quiet'}`}>
            {player.ceki ? id.game.ceki : id.game.notCeki}
          </span>
        </div>
      </header>
      <div className="game-seat-metrics">
        <span>{id.game.handCount(player.handCount)}</span>
        <span>{id.game.gameTotal(total)}</span>
      </div>
      <div className="game-seat-tables">
        <TableGroups groups={player.table} label={id.game.finalTable} />
        <TableGroups groups={player.pending} label={id.game.pendingTable} />
      </div>
    </article>
  );
}
