import { DEFAULT_RULES, type PointValues, type Rules } from '../shared/constants.js';
import type { GamePlayer, MatchScore, MatchState, SeatState } from '../shared/types.js';
import { getCardDetails, type CardId, type CardRank } from './cards.js';
import { isSeriActive } from './combos.js';
import { groupHand } from './grouping.js';

const FACE_RANKS = new Set<CardRank>(['J', 'Q', 'K']);

function cardPoints(card: CardId, values: PointValues): number {
  const rank = getCardDetails(card)?.rank;
  if (rank === 'A') return values.ace;
  if (rank && FACE_RANKS.has(rank)) return values.face;
  return values.number;
}

function tablePoints(groups: readonly (readonly CardId[])[], values: PointValues): number {
  return groups.flat().reduce((sum, card) => sum + cardPoints(card, values), 0);
}

export function scoreMatch(
  match: MatchState,
  seats: readonly (GamePlayer | SeatState)[],
  rules: Readonly<Rules> = DEFAULT_RULES,
): MatchScore[] {
  if (match.status !== 'ended' || match.endReason === null || match.endSeat === null) return [];

  return seats.map(({ seat }) => {
    if (match.endReason === 'explosion') {
      const explosion = seat === match.endSeat ? rules.explosionPenalty : 0;
      return {
        seat,
        combo: 0,
        finisher: 0,
        unmatched: 0,
        trap: 0,
        explosion,
        total: explosion,
        groupedHand: [],
        unmatchedHand: [],
        trapCards: [],
      };
    }

    const table = match.table[seat] ?? [];
    const hand = match.hands[seat] ?? [];
    const grouping = groupHand(hand, isSeriActive(table), rules);
    const combo = tablePoints(table, rules.comboPoints) + grouping.comboPoints;
    const finisher = match.endReason === 'ceki' && seat === match.endSeat && match.finisher !== null
      ? cardPoints(match.finisher, rules.finisherPoints)
      : 0;
    const trapCards = match.traps.filter((trap) => trap.makerSeat === seat).map(({ card }) => card);
    const trap = trapCards.reduce((sum, card) => sum + cardPoints(card, rules.trapPoints), 0);
    const unmatched = grouping.unmatchedPoints;

    return {
      seat,
      combo,
      finisher,
      unmatched,
      trap,
      explosion: 0,
      total: combo + finisher + unmatched + trap,
      groupedHand: grouping.groups.map(({ cards }) => cards),
      unmatchedHand: grouping.unmatched,
      trapCards,
    };
  });
}
