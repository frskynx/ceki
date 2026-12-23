import { describe, expect, it } from 'vitest';
import cardsFixture from '../../../fixtures/cards-messy.json' with { type: 'json' };
import { classifyCombo, isSeriActive } from './combos.js';
import { parseCard, type CardId } from './cards.js';

function parseCards(texts: readonly string[]): CardId[] {
  return texts.map((text) => {
    const result = parseCard(text);
    if (!result.ok) throw new Error(`Invalid test card: ${text}`);
    return result.card;
  });
}

const validCombos: readonly { cards: readonly string[]; expected: unknown }[] = [
  { cards: ['2s', '3s', '4s'], expected: { kind: 'seri' } },
  { cards: ['5h', '6h', '7h', '8h', '9h', '10h'], expected: { kind: 'seri' } },
  { cards: ['2c', '3c', '4c', '5c', '6c', '7c', '8c', '9c', '10c'], expected: { kind: 'seri' } },
  { cards: ['Jd', 'Qd', 'Kd'], expected: { kind: 'seri' } },
  { cards: ['6s', '6h', '6d'], expected: { kind: 'reel' } },
  { cards: ['Qs', 'Qh', 'Qd', 'Qc'], expected: { kind: 'reel' } },
  { cards: ['As', 'Ah', 'Ad'], expected: { kind: 'reel' } },
  { cards: ['As', 'Ah', 'Ad', 'Ac'], expected: { kind: 'reel', fourAce: true } },
];

const invalidCombos: readonly string[][] = [
  ['9s', '10s', 'Js'],
  ['10h', 'Jh', 'Qh'],
  ['Qh', 'Kh'],
  ['Kc', 'Ac'],
  ['As', '2s', '3s'],
  ['3s', '4h', '5s'],
  ['4s', '6s', '7s'],
  ['Qh', 'Kh', 'Ah'],
  ['5s', '5h'],
  ['5s', '5s', '5h'],
  ['5s', '5h', '5d', '5c', '5s'],
  ['2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s', 'Js'],
];

describe('classifyCombo', () => {
  it.each(validCombos)('classifies $cards', ({ cards, expected }) => {
    expect(classifyCombo(parseCards(cards))).toEqual(expected);
  });

  it.each(validCombos)('is independent of input order for $cards', ({ cards, expected }) => {
    expect(classifyCombo(parseCards([...cards].reverse()))).toEqual(expected);
  });

  it.each(invalidCombos.map((cards) => ({ cards })))('rejects invalid combo $cards', ({ cards }) => {
    expect(classifyCombo(parseCards(cards))).toBeNull();
  });

  it('rejects duplicate card ids from fixture A', () => {
    expect(classifyCombo(parseCards(cardsFixture.duplicateIds))).toBeNull();
  });

  it('rejects an unknown canonical id at runtime', () => {
    expect(classifyCombo(['2s', '3s', 'unknown'] as unknown as CardId[])).toBeNull();
  });
});

describe('isSeriActive', () => {
  it('activates for any Seri or four Ace, but not an ordinary Reel or three Ace', () => {
    expect(isSeriActive([parseCards(['2s', '3s', '4s'])])).toBe(true);
    expect(isSeriActive([parseCards(['As', 'Ah', 'Ad', 'Ac'])])).toBe(true);
    expect(isSeriActive([parseCards(['7s', '7h', '7d'])])).toBe(false);
    expect(isSeriActive([parseCards(['As', 'Ah', 'Ad'])])).toBe(false);
    expect(isSeriActive([])).toBe(false);
  });
});
