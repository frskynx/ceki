import { describe, expect, it } from 'vitest';
import handsFixture from '../../../fixtures/hands.json' with { type: 'json' };
import { validateDiscardTarget } from './jago.js';
import { parseCard, type CardId } from './cards.js';

type Expected = 'valid' | 'too_early' | 'unknown_target' | 'no_jago' | 'reel_needs_seri';

function parseCards(texts: readonly string[]): CardId[] {
  return texts.map((text) => {
    const result = parseCard(text);
    if (!result.ok) throw new Error(`Invalid test card: ${text}`);
    return result.card;
  });
}

describe('validateDiscardTarget', () => {
  it.each(handsFixture.discardTargets)('$name', ({ hand, target, table, expected }) => {
    const result = validateDiscardTarget({
      initialHand: parseCards(hand),
      finalTable: table.map(parseCards),
      discard: parseCards([target]),
      target: parseCards([target])[0]!,
      turnNumber: 4,
      playerCount: 3,
    });

    if ((expected as Expected) === 'valid') {
      expect(result).toEqual({ ok: true, cards: parseCards([target]) });
    } else {
      expect(result).toEqual({ ok: false, code: expected });
    }
  });

  it.each([
    ...[1, 2, 3].map((turnNumber) => ({ turnNumber, playerCount: 3 })),
    ...[1, 2, 3, 4].map((turnNumber) => ({ turnNumber, playerCount: 4 })),
  ])('rejects turn $turnNumber before a full round of $playerCount players', ({ turnNumber, playerCount }) => {
    expect(validateDiscardTarget({
      initialHand: parseCards(['5s', '6s']),
      finalTable: [],
      discard: parseCards(['4s']),
      target: parseCards(['4s'])[0]!,
      turnNumber,
      playerCount,
    })).toEqual({ ok: false, code: 'too_early' });
  });

  it('rejects a target absent from Discard', () => {
    expect(validateDiscardTarget({
      initialHand: parseCards(['5s', '6s']),
      finalTable: [],
      discard: parseCards(['7c']),
      target: parseCards(['4s'])[0]!,
      turnNumber: 4,
      playerCount: 3,
    })).toEqual({ ok: false, code: 'unknown_target' });
  });

  it('does not build a Jago from a card drawn this turn', () => {
    expect(validateDiscardTarget({
      initialHand: parseCards(['5s']),
      finalTable: [],
      discard: parseCards(['4s']),
      target: parseCards(['4s'])[0]!,
      turnNumber: 4,
      playerCount: 3,
    })).toEqual({ ok: false, code: 'no_jago' });
  });

  it('takes the target and every card stacked above it', () => {
    expect(validateDiscardTarget({
      initialHand: parseCards(['5s', '6s']),
      finalTable: [],
      discard: parseCards(['9d', '4s', '7s', '2c']),
      target: parseCards(['4s'])[0]!,
      turnNumber: 4,
      playerCount: 3,
    })).toEqual({ ok: true, cards: parseCards(['4s', '7s', '2c']) });
  });
});
