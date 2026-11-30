import { describe, expect, it } from 'vitest';
import handsFixture from '../../fixtures/hands.json' with { type: 'json' };
import { findCekiCards } from './ceki.js';
import { parseCard, type CardId } from './cards.js';

function parseCards(texts: readonly string[]): CardId[] {
  return texts.map((text) => {
    const result = parseCard(text);
    if (!result.ok) throw new Error(`Invalid test card: ${text}`);
    return result.card;
  });
}

describe('findCekiCards', () => {
  it.each(handsFixture.ceki)('$name', ({ hand, ownTable, allTableCards, expected }) => {
    expect(findCekiCards(
      parseCards(hand),
      ownTable.map(parseCards),
      parseCards(allTableCards),
    )).toEqual(parseCards(expected));
  });
});
