import { CARD_RANKS, getCardDetails, type CardId, type CardRank } from './cards.js';
import { isSeriActive } from './combos.js';

export type DiscardTargetError = 'too_early' | 'unknown_target' | 'no_jago' | 'reel_needs_seri';

export type DiscardTargetResult =
  | { ok: true; cards: CardId[] }
  | { ok: false; code: DiscardTargetError };

export interface DiscardTargetInput {
  initialHand: readonly CardId[];
  finalTable: readonly (readonly CardId[])[];
  discard: readonly CardId[];
  target: CardId;
  turnNumber: number;
  playerCount: number;
}

const NUMBER_RANKS = new Set<CardRank>(['2', '3', '4', '5', '6', '7', '8', '9', '10']);
const FACE_RANKS = new Set<CardRank>(['J', 'Q', 'K']);

function rankGroup(rank: CardRank): 'number' | 'face' | null {
  if (NUMBER_RANKS.has(rank)) return 'number';
  if (FACE_RANKS.has(rank)) return 'face';
  return null;
}

function targetCompletesJago(hand: readonly CardId[], target: CardId): { seri: boolean; reel: boolean } {
  const targetDetails = getCardDetails(target);
  if (!targetDetails) return { seri: false, reel: false };

  let seri = false;
  let reel = false;
  for (let firstIndex = 0; firstIndex < hand.length; firstIndex += 1) {
    const first = getCardDetails(hand[firstIndex]!);
    if (!first) continue;
    for (let secondIndex = firstIndex + 1; secondIndex < hand.length; secondIndex += 1) {
      const second = getCardDetails(hand[secondIndex]!);
      if (!second) continue;

      if (
        first.rank === second.rank &&
        first.rank === targetDetails.rank &&
        first.suit !== second.suit &&
        targetDetails.suit !== first.suit &&
        targetDetails.suit !== second.suit
      ) {
        reel = true;
      }

      const group = rankGroup(first.rank);
      if (
        first.suit !== second.suit ||
        first.suit !== targetDetails.suit ||
        group === null ||
        rankGroup(second.rank) !== group ||
        rankGroup(targetDetails.rank) !== group
      ) {
        continue;
      }

      const firstRank = CARD_RANKS.indexOf(first.rank);
      const secondRank = CARD_RANKS.indexOf(second.rank);
      if (Math.abs(firstRank - secondRank) !== 1) continue;

      const targetRank = CARD_RANKS.indexOf(targetDetails.rank);
      if (targetRank === Math.min(firstRank, secondRank) - 1 || targetRank === Math.max(firstRank, secondRank) + 1) {
        seri = true;
      }
    }
  }

  return { seri, reel };
}

function isFourthAce(hand: readonly CardId[], target: CardId): boolean {
  return getCardDetails(target)?.rank === 'A' && hand.filter((card) => getCardDetails(card)?.rank === 'A').length === 3;
}

export function validateDiscardTarget(input: DiscardTargetInput): DiscardTargetResult {
  if (input.turnNumber <= input.playerCount) return { ok: false, code: 'too_early' };

  const targetIndex = input.discard.indexOf(input.target);
  if (targetIndex === -1) return { ok: false, code: 'unknown_target' };

  const completion = targetCompletesJago(input.initialHand, input.target);
  if (!completion.seri && !completion.reel) return { ok: false, code: 'no_jago' };

  if (
    completion.reel &&
    !completion.seri &&
    !isFourthAce(input.initialHand, input.target) &&
    !isSeriActive(input.finalTable)
  ) {
    return { ok: false, code: 'reel_needs_seri' };
  }

  return { ok: true, cards: input.discard.slice(targetIndex) };
}
