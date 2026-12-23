import { CARD_RANKS, getCardDetails, type CardId, type CardRank } from './cards.js';
import { isSeriActive } from './combos.js';

export type DiscardTargetError =
  | 'too_early'
  | 'unknown_target'
  | 'no_jago'
  | 'jago_required'
  | 'jago_invalid'
  | 'reel_needs_seri';

export type DiscardTargetResult =
  | { ok: true; cards: CardId[] }
  | { ok: false; code: DiscardTargetError };

export interface JagoCompletion {
  pair: readonly [CardId, CardId];
  kind: 'seri' | 'reel';
}

export interface DiscardTargetInput {
  initialHand: readonly CardId[];
  finalTable: readonly (readonly CardId[])[];
  discard: readonly CardId[];
  target: CardId;
  turnNumber: number;
  playerCount: number;
  jago?: readonly CardId[];
}

const NUMBER_RANKS = new Set<CardRank>(['2', '3', '4', '5', '6', '7', '8', '9', '10']);
const FACE_RANKS = new Set<CardRank>(['J', 'Q', 'K']);

function rankGroup(rank: CardRank): 'number' | 'face' | null {
  if (NUMBER_RANKS.has(rank)) return 'number';
  if (FACE_RANKS.has(rank)) return 'face';
  return null;
}

export function findJagoPairs(hand: readonly CardId[], target: CardId): JagoCompletion[] {
  const targetDetails = getCardDetails(target);
  if (!targetDetails) return [];

  const completions: JagoCompletion[] = [];
  for (let firstIndex = 0; firstIndex < hand.length; firstIndex += 1) {
    const firstCard = hand[firstIndex]!;
    const first = getCardDetails(firstCard);
    if (!first) continue;
    for (let secondIndex = firstIndex + 1; secondIndex < hand.length; secondIndex += 1) {
      const secondCard = hand[secondIndex]!;
      const second = getCardDetails(secondCard);
      if (!second) continue;

      if (
        first.rank === second.rank &&
        first.rank === targetDetails.rank &&
        first.suit !== second.suit &&
        targetDetails.suit !== first.suit &&
        targetDetails.suit !== second.suit
      ) {
        completions.push({ pair: [firstCard, secondCard], kind: 'reel' });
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
        completions.push({ pair: [firstCard, secondCard], kind: 'seri' });
      }
    }
  }

  return completions;
}

function isFourthAce(hand: readonly CardId[], target: CardId): boolean {
  return getCardDetails(target)?.rank === 'A' && hand.filter((card) => getCardDetails(card)?.rank === 'A').length === 3;
}

export function validateDiscardTarget(input: DiscardTargetInput): DiscardTargetResult {
  if (input.turnNumber <= input.playerCount) return { ok: false, code: 'too_early' };

  const targetIndex = input.discard.indexOf(input.target);
  if (targetIndex === -1) return { ok: false, code: 'unknown_target' };

  const completions = findJagoPairs(input.initialHand, input.target);
  if (completions.length === 0) return { ok: false, code: 'no_jago' };

  let selected = completions;
  if (input.jago !== undefined) {
    if (input.jago.length !== 2) return { ok: false, code: 'jago_required' };
    if (
      new Set(input.jago).size !== 2 ||
      input.jago.some((card) => !input.initialHand.includes(card))
    ) {
      return { ok: false, code: 'jago_invalid' };
    }
    selected = findJagoPairs(input.jago, input.target);
    if (selected.length === 0) return { ok: false, code: 'jago_invalid' };
  }

  const hasSeri = selected.some(({ kind }) => kind === 'seri');
  const hasReel = selected.some(({ kind }) => kind === 'reel');

  if (
    hasReel &&
    !hasSeri &&
    !isFourthAce(input.initialHand, input.target) &&
    !isSeriActive(input.finalTable)
  ) {
    return { ok: false, code: 'reel_needs_seri' };
  }

  return { ok: true, cards: input.discard.slice(targetIndex) };
}
