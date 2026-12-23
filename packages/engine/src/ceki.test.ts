import { describe, expect, it } from 'vitest';
import handsFixture from '../../../fixtures/hands.json' with { type: 'json' };
import { findCekiCards } from './ceki.js';
import { buildDeck, parseCard, type CardId } from './cards.js';
import { isSeriActive } from './combos.js';
import { canPartitionHand } from './grouping.js';

function parseCards(texts: readonly string[]): CardId[] {
  return texts.map((text) => {
    const result = parseCard(text);
    if (!result.ok) throw new Error(`Invalid test card: ${text}`);
    return result.card;
  });
}

function referenceFindCekiCards(
  hand: readonly CardId[],
  ownTable: readonly (readonly CardId[])[],
  allTableCards: readonly CardId[],
): CardId[] {
  if (hand.length === 0) return [];
  const unavailable = new Set<CardId>([...hand, ...allTableCards]);
  const seriActive = isSeriActive(ownTable);
  return buildDeck().filter((candidate) => {
    if (unavailable.has(candidate)) return false;
    const extendedHand = [...hand, candidate];
    return extendedHand.some((_, finisherIndex) =>
      canPartitionHand(extendedHand.filter((__, index) => index !== finisherIndex), seriActive));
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

  it('matches the exhaustive rule definition for seeded hands', () => {
    for (let seed = 1; seed <= 8; seed += 1) {
      const randomDeck = buildDeck();
      let random = seed;
      for (let index = randomDeck.length - 1; index > 0; index -= 1) {
        random = (Math.imul(random, 1_664_525) + 1_013_904_223) >>> 0;
        const other = random % (index + 1);
        [randomDeck[index], randomDeck[other]] = [randomDeck[other]!, randomDeck[index]!];
      }
      const ownTable = seed % 2 === 0 ? [parseCards(['2s', '3s', '4s'])] : [];
      const allTableCards = ownTable.flat();
      const blocked = new Set(allTableCards);
      const hand = randomDeck.filter((card) => !blocked.has(card)).slice(0, 9);

      expect(findCekiCards(hand, ownTable, allTableCards)).toEqual(
        referenceFindCekiCards(hand, ownTable, allTableCards),
      );
    }
  });
});
