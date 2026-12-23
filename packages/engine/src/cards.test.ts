import { describe, expect, it } from 'vitest';
import cardsFixture from '../../../fixtures/cards-messy.json' with { type: 'json' };
import { buildDeck, formatCard, parseCard } from './cards.js';

describe('parseCard', () => {
  it.each(cardsFixture.valid)('normalizes $text to $card', ({ text, card }) => {
    expect(parseCard(text)).toEqual({ ok: true, card });
  });

  it.each(cardsFixture.invalid)('rejects %j with a typed error', (text) => {
    expect(parseCard(text)).toEqual({ ok: false, code: 'invalid_card' });
  });

  it('builds one canonical 52-card deck in suit-then-rank order', () => {
    const deck = buildDeck();

    expect(deck).toHaveLength(52);
    expect(new Set(deck).size).toBe(52);
    for (const suit of ['s', 'h', 'd', 'c']) {
      expect(deck.filter((card) => card.endsWith(suit))).toHaveLength(13);
    }
    expect(deck.slice(0, 13)).toEqual([
      'As', '2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s', 'Js', 'Qs', 'Ks',
    ]);
  });

  it('round-trips every card through display formatting', () => {
    for (const card of buildDeck()) {
      expect(parseCard(formatCard(card))).toEqual({ ok: true, card });
    }
  });
});
