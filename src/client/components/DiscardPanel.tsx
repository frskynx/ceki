import type { CardId } from '../../engine/cards.js';
import { id } from '../i18n/id.js';
import { cardLabel, PlayingCard } from './PlayingCard.js';

interface DiscardPanelProps {
  cards: readonly CardId[];
  selectedCard: CardId | null;
  onSelectCard: (card: CardId) => void;
}

export function DiscardPanel({ cards, selectedCard, onSelectCard }: DiscardPanelProps) {
  return (
    <section className="game-discard-panel panel" aria-labelledby="game-discard-title">
      <header className="game-panel-heading">
        <div>
          <p className="section-kicker">{id.game.discardEyebrow}</p>
          <h2 id="game-discard-title">{id.game.discardTitle}</h2>
        </div>
        <span className="game-count-badge">{id.game.discardCount(cards.length)}</span>
      </header>
      {cards.length === 0 ? (
        <p className="game-discard-empty">{id.game.emptyDiscard}</p>
      ) : (
        <ol className="game-discard-cards" aria-label={id.game.discardOrderLabel}>
          {cards.map((card, index) => {
            const isTop = index === cards.length - 1;
            return (
              <li key={`${card}-${index}`}>
                <button
                  className="game-discard-card"
                  type="button"
                  aria-label={id.game.discardCardLabel(cardLabel(card), isTop)}
                  aria-pressed={selectedCard === card}
                  onClick={() => onSelectCard(card)}
                >
                  <PlayingCard card={card} size="discard" />
                  {isTop && <span className="game-discard-top-label">{id.game.topDiscard}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
