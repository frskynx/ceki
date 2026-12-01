import { describe, expect, it } from 'vitest';
import { appendTableGroup } from './table-groups.js';

describe('appendTableGroup', () => {
  it('keeps pending groups and appends the selected cards as one group', () => {
    const pending = [['2c', '3c', '4c']] as const;
    const selected = ['7s', '7h', '7d'] as const;

    expect(appendTableGroup(pending, selected)).toEqual([
      ['2c', '3c', '4c'],
      ['7s', '7h', '7d'],
    ]);
    expect(pending).toEqual([['2c', '3c', '4c']]);
  });

  it('returns copied pending groups when nothing is selected', () => {
    const pending = [['2c', '3c', '4c']] as const;
    const result = appendTableGroup(pending, []);

    expect(result).toEqual([['2c', '3c', '4c']]);
    expect(result[0]).not.toBe(pending[0]);
  });
});
