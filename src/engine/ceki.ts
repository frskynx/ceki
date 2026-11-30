import { buildDeck, type CardId } from './cards.js';
import { isSeriActive } from './combos.js';
import { canPartitionHand } from './grouping.js';

export function findCekiCards(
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
    return extendedHand.some((_, finisherIndex) => {
      const groupedHand = extendedHand.filter((__, index) => index !== finisherIndex);
      return canPartitionHand(groupedHand, seriActive);
    });
  });
}
