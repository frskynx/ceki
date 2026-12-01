import type { CardId } from '../engine/cards.js';

export function appendTableGroup(
  pendingGroups: readonly (readonly CardId[])[],
  selectedCards: readonly CardId[],
): CardId[][] {
  return [
    ...pendingGroups.map((group) => [...group]),
    ...(selectedCards.length === 0 ? [] : [[...selectedCards]]),
  ];
}
