import { CARD_RANKS, getCardDetails, isCardId, type CardId, type CardRank } from './cards.js';

export type ComboClassification = { kind: 'seri' } | { kind: 'reel'; fourAce?: true };

const NUMBER_RANKS = new Set<CardRank>(['2', '3', '4', '5', '6', '7', '8', '9', '10']);
const FACE_RANKS = new Set<CardRank>(['J', 'Q', 'K']);

function rankGroup(rank: CardRank): 'number' | 'face' | null {
  if (NUMBER_RANKS.has(rank)) return 'number';
  if (FACE_RANKS.has(rank)) return 'face';
  return null;
}

export function classifyCombo(cards: readonly CardId[]): ComboClassification | null {
  if (cards.length < 3 || cards.length > 9 || !cards.every(isCardId) || new Set(cards).size !== cards.length) {
    return null;
  }

  const details = cards.map(getCardDetails);
  if (details.some((card) => card === null)) return null;
  const validDetails = details.filter((card) => card !== null);
  const first = validDetails[0];
  if (!first) return null;

  if (
    (cards.length === 3 || cards.length === 4) &&
    validDetails.every((card) => card.rank === first.rank) &&
    new Set(validDetails.map((card) => card.suit)).size === cards.length
  ) {
    if (cards.length === 4 && first.rank === 'A') return { kind: 'reel', fourAce: true };
    return { kind: 'reel' };
  }

  const group = rankGroup(first.rank);
  if (group === null || validDetails.some((card) => card.suit !== first.suit || rankGroup(card.rank) !== group)) {
    return null;
  }

  const ranks = validDetails.map((card) => CARD_RANKS.indexOf(card.rank)).sort((left, right) => left - right);
  if (ranks.some((rank, index) => rank !== ranks[0]! + index)) return null;
  return { kind: 'seri' };
}

export function isSeriActive(table: readonly (readonly CardId[])[]): boolean {
  return table.some((cards) => {
    const combo = classifyCombo(cards);
    return combo?.kind === 'seri' || (combo?.kind === 'reel' && combo.fourAce === true);
  });
}
