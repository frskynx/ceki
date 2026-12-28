import { describe, expect, it } from '@jest/globals';

import {
  canLayDownSelection,
  comboSummary,
  lockSatisfied,
  markerForCard,
  moveCardByOffset,
  reconcileHandOrder,
  reorderCard,
  selectedInOrder,
  toggleSelection,
} from './rules';

describe('game selection and lay_down rules', () => {
  it('accepts valid seri, always allows four Aces, and gates other reels on an active Seri', () => {
    expect(canLayDownSelection(['2s', '3s', '4s'], [])).toBe(true);
    expect(canLayDownSelection(['2s', '3s'], [])).toBe(false);
    expect(canLayDownSelection(['2s', '3s', '5s'], [])).toBe(false);
    expect(canLayDownSelection(['As', 'Ah', 'Ad', 'Ac'], [])).toBe(true);
    expect(canLayDownSelection(['2s', '2h', '2d'], [])).toBe(false);
    expect(canLayDownSelection(['2s', '2h', '2d'], [['3s', '4s', '5s']])).toBe(true);
    expect(canLayDownSelection(['2s', '2h', '2d'], [['As', 'Ah', 'Ad', 'Ac']])).toBe(true);
    expect(canLayDownSelection(['2s', '2h', '2d'], [['3s', '3h', '3d']])).toBe(false);
  });

  it('checks the Jago target lock only when turn.draw exists and the group contains target plus both Jago', () => {
    const draw = { kind: 'discard' as const, target: '4s' as const, jago: ['2s', '3s'] as const, above: ['5s' as const] };
    expect(lockSatisfied([['2s', '3s', '4s']], draw)).toBe(true);
    expect(lockSatisfied([['2s', '3s']], draw)).toBe(false);
    expect(lockSatisfied([['3s', '4s']], draw)).toBe(false);
    expect(lockSatisfied([['2s', '3s', '4s']], undefined)).toBe(false);
  });

  it('keeps manual hand order, appends new cards, and removes cards that left the hand', () => {
    expect(reconcileHandOrder(['7h', '2s', '4s'], ['2s', '3s', '4s', '9c'])).toEqual(['2s', '4s', '3s', '9c']);
    expect(selectedInOrder(['7h', '2s', '4s'], ['4s', '2s'])).toEqual(['2s', '4s']);
    expect(toggleSelection(['2s'], '4s')).toEqual(['2s', '4s']);
    expect(toggleSelection(['2s', '4s'], '2s')).toEqual(['4s']);
    expect(reorderCard(['2s', '3s', '4s'], '4s', 0)).toEqual(['4s', '2s', '3s']);
    expect(moveCardByOffset(['2s', '3s', '4s'], '2s', 1)).toEqual(['3s', '2s', '4s']);
  });

  it('labels pending combos and resolves private markers by card id', () => {
    expect(comboSummary(['2s', '3s', '4s'])).toEqual({ kind: 'seri', points: 3, label: 'Seri +3' });
    expect(comboSummary(['As', 'Ah', 'Ad', 'Ac'])).toEqual({ kind: 'reel', points: 12, label: 'Reel +12' });
    const draw = { kind: 'discard' as const, target: '4s' as const, jago: ['2s', '3s'] as const, above: ['5s' as const] };
    expect(markerForCard(draw, '2s')).toBe('jago');
    expect(markerForCard(draw, '4s')).toBe('target');
    expect(markerForCard(draw, '5s')).toBe('ikut');
    expect(markerForCard(draw, '7h')).toBeNull();
    expect(markerForCard(undefined, '2s')).toBeNull();
  });
});
