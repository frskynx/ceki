import { DEFAULT_RULES, type Rules } from '../shared/constants.js';
import type { EngineResult, GameRecord, GameState } from '../shared/types.js';
import { createInitialGameState } from './game.js';
import { applyGameEvent } from './match.js';

export function reduceGame(
  game: Pick<GameRecord, 'players' | 'events'>,
  rules: Readonly<Rules> = DEFAULT_RULES,
): EngineResult<GameState> {
  const initial = createInitialGameState(game.players, rules);
  if (!initial.ok) return initial;

  let state = initial.value;
  for (const event of game.events) {
    const result = applyGameEvent(state, event, rules);
    if (!result.ok) return result;
    state = result.value;
  }
  return { ok: true, value: state };
}
