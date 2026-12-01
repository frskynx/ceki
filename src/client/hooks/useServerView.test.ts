import { describe, expect, it } from 'vitest';
import { parseServerView } from './useServerView.js';

describe('parseServerView', () => {
  it('accepts a lobby view from the SSE stream', () => {
    const view = parseServerView(JSON.stringify({
      phase: 'lobby',
      viewer: { isHost: false },
      players: [],
    }));
    expect(view?.phase).toBe('lobby');
  });

  it('ignores malformed or unrelated event data', () => {
    expect(parseServerView('{broken')).toBeNull();
    expect(parseServerView(JSON.stringify({ phase: 'other', viewer: {}, players: [] }))).toBeNull();
  });
});
