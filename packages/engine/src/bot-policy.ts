import type { EngineResult } from './types.js';
import type { GameState } from './types.js';
import { isCardId, type CardId } from './cards.js';
import type { PlayerAction } from './match.js';

export type RandomIndex = (maxExclusive: number) => number;

export function chooseReplacementAction(
  state: GameState,
  randomIndex: RandomIndex,
): EngineResult<PlayerAction> {
  const match = state.currentMatch;
  if (state.status !== 'active' || match === null || match.status !== 'running') {
    return { ok: false, error: 'game_not_active' };
  }

  if (match.turn.phase === 'draw') {
    return match.deck.length === 0
      ? { ok: false, error: 'deck_empty' }
      : { ok: true, value: { type: 'draw_deck' } };
  }

  if (match.turn.draw !== null) {
    const pendingGroups = match.pending?.seat === match.turn.seat ? match.pending.groups : [];
    const draw = match.turn.draw;
    const requiredGroupIsPending = pendingGroups.some((group) =>
      group.includes(draw.target) && draw.jago.every((card) => group.includes(card)));
    if (!requiredGroupIsPending) return { ok: false, error: 'wrong_phase' };
  }

  const pending = new Set(match.pending?.seat === match.turn.seat ? match.pending.groups.flat() : []);
  const hand = (match.hands[match.turn.seat] ?? []).filter((card) => !pending.has(card));
  if (hand.length === 0) return { ok: false, error: 'no_card_to_discard' };

  let index: number;
  try {
    index = randomIndex(hand.length);
  } catch {
    return { ok: false, error: 'invalid_random' };
  }
  if (!Number.isInteger(index) || index < 0 || index >= hand.length) {
    return { ok: false, error: 'invalid_random' };
  }

  const card: CardId | undefined = hand[index];
  if (card === undefined || !isCardId(card)) return { ok: false, error: 'invalid_random' };
  return { ok: true, value: { type: 'discard', card } };
}
