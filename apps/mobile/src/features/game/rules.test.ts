import { describe, expect, it } from '@jest/globals';

import {
  canLayDownSelection,
  comboSummary,
  dragSortTargetIndex,
  lockSatisfied,
  markerForCard,
  moveCardByOffset,
  pointInRect,
  reconcileHandOrder,
  reorderCard,
  selectedInOrder,
  sortCardsBySuit,
  sortCardsByValue,
  sortIndexAtPoint,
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

  it('sorts cards by suit or value using the design order', () => {
    const hand = ['As', '10h', '3s', '2d', 'Kc', '2s'] as const;
    expect(sortCardsBySuit(hand)).toEqual(['2s', '3s', 'As', '2d', 'Kc', '10h']);
    expect(sortCardsByValue(hand)).toEqual(['2s', '2d', '3s', '10h', 'Kc', 'As']);
    expect(sortCardsBySuit([])).toEqual([]);
  });

  it('keeps manual hand order, appends new cards, and removes cards that left the hand', () => {
    expect(reconcileHandOrder(['7h', '2s', '4s'], ['2s', '3s', '4s', '9c'])).toEqual(['2s', '4s', '3s', '9c']);
    expect(selectedInOrder(['7h', '2s', '4s'], ['4s', '2s'])).toEqual(['2s', '4s']);
    expect(toggleSelection(['2s'], '4s')).toEqual(['2s', '4s']);
    expect(toggleSelection(['2s', '4s'], '2s')).toEqual(['4s']);
    expect(reorderCard(['2s', '3s', '4s'], '4s', 0)).toEqual(['4s', '2s', '3s']);
    expect(moveCardByOffset(['2s', '3s', '4s'], '2s', 1)).toEqual(['3s', '2s', '4s']);
  });

  it('resolves drag drop zones, grid sort slots, and tray sort offsets from absolute coordinates', () => {
    const combo = { x: 16, y: 180, width: 330, height: 200 };
    expect(pointInRect(combo, 100, 250)).toBe(true);
    expect(pointInRect(combo, 15, 250)).toBe(false);
    expect(pointInRect(null, 100, 250)).toBe(false);

    const grid = { x: 29, y: 380, width: 332, height: 316 };
    const geometry = { cols: 7, cardWidth: 44, cardHeight: 60, gap: 4 };
    expect(sortIndexAtPoint(grid, 29 + 2 * 48 + 10, 380 + 1 * 64 + 10, geometry, 12)).toBe(9);
    expect(sortIndexAtPoint(grid, 29 + 6 * 48, 380 + 4 * 64, geometry, 34)).toBe(34 - 1);
    expect(sortIndexAtPoint(grid, 29 + 6 * 48, 380 + 4 * 64, geometry, 4)).toBe(3);
    expect(sortIndexAtPoint(grid, 10, 10, geometry, 12)).toBeNull();

    expect(dragSortTargetIndex(1, 0, 40, 5)).toBe(1);
    expect(dragSortTargetIndex(1, 90, 40, 5)).toBe(3);
    expect(dragSortTargetIndex(0, -100, 40, 5)).toBe(0);
    expect(dragSortTargetIndex(4, 200, 40, 5)).toBe(4);
    expect(dragSortTargetIndex(2, 80, 0, 5)).toBe(2);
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
