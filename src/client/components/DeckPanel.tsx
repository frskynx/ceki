import { id } from '../i18n/id.js';

export function DeckPanel({ count }: { count: number }) {
  return (
    <section className="game-deck-panel panel" aria-label={id.game.deckLabel}>
      <p className="section-kicker">{id.game.deckEyebrow}</p>
      <div className="game-deck-back" aria-hidden="true"><span>C</span></div>
      <p className="game-deck-count">{id.game.deckCount(count)}</p>
    </section>
  );
}
