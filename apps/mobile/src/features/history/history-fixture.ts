import {
  applyGameEvent,
  buildDeck,
  createInitialGameState,
  createPlayerEvent,
  nextStarterSeat,
  parseCard,
  type CardId,
  type GameEvent,
  type GameRecord,
  type PlayerAction,
} from '@ceki/engine';

import { localPlayers } from '../ai/local-game';

const BASE_TIME = Date.parse('2026-12-29T00:00:00.000Z');

function card(text: string): CardId {
  const parsed = parseCard(text);
  if (!parsed.ok) throw new Error(`Invalid fixture card: ${text}`);
  return parsed.card;
}

function historyDeck(): CardId[] {
  const opening = ['2s', '3s', '4s', '10h', '10d', '10c', 'Qh', 'Qd', 'Qc'].map(card);
  const highCards = ['As', 'Ah', 'Ad', 'Ac'].map(card);
  const used = new Set([...opening, ...highCards]);
  const remaining = buildDeck().filter((candidate) => !used.has(candidate));
  return [...opening, ...remaining.slice(0, 18), ...highCards, ...remaining.slice(18)];
}

export function finishedLocalAiRecord(): GameRecord {
  const players = localPlayers(3, 'Ayu', (seat) => `Bot ${seat}`);
  const initial = createInitialGameState(players);
  if (!initial.ok) throw new Error(`Could not create history fixture: ${initial.error}`);
  let state = initial.value;
  const events: GameEvent[] = [];
  let eventTime = BASE_TIME;

  const append = (event: GameEvent): void => {
    const next = applyGameEvent(state, event);
    if (!next.ok) throw new Error(`Invalid history fixture event ${event.type}: ${next.error}`);
    events.push(event);
    state = next.value;
  };
  const act = (seat: number, action: PlayerAction): void => {
    const created = createPlayerEvent(state, seat, action, new Date(eventTime++).toISOString());
    if (!created.ok) throw new Error(`Invalid history fixture action ${action.type}: ${created.error}`);
    append(created.value);
  };

  for (let matchIndex = 1; state.status === 'active' && matchIndex <= 100; matchIndex += 1) {
    const starterSeat = state.currentMatch === null ? 0 : nextStarterSeat(state);
    append({
      type: 'match_started',
      matchIndex,
      starterSeat,
      deck: historyDeck(),
      at: new Date(eventTime++).toISOString(),
    });
    act(0, { type: 'lay_down', group: ['2s', '3s', '4s'].map(card) });
    act(0, { type: 'lay_down', group: ['10h', '10d', '10c'].map(card) });
    act(0, { type: 'lay_down', group: ['Qh', 'Qd', 'Qc'].map(card) });

    while (state.currentMatch?.turn.seat !== 0) {
      const currentSeat = state.currentMatch?.turn.seat;
      if (currentSeat === undefined) throw new Error('History fixture lost the active turn.');
      act(currentSeat, { type: 'draw_deck' });
      const hand = state.currentMatch?.hands[currentSeat] ?? [];
      const discardCard = [...hand].reverse().find((candidate) => {
        const created = createPlayerEvent(state, currentSeat, { type: 'discard', card: candidate }, new Date(eventTime).toISOString());
        if (!created.ok) return false;
        const result = applyGameEvent(state, created.value);
        return result.ok && result.value.currentMatch?.status === 'running';
      });
      if (discardCard === undefined) throw new Error('History fixture could not find a safe discard.');
      act(currentSeat, { type: 'discard', card: discardCard });
    }

    act(0, { type: 'draw_deck' });
    const finisher = state.currentMatch?.hands[0]?.at(-1);
    if (finisher === undefined) throw new Error('History fixture did not draw a finisher.');
    act(0, { type: 'discard', card: finisher });
  }

  return {
    schemaVersion: 1,
    gameId: 'local-2026-12-29T00:00:00.000Z',
    createdAt: new Date(BASE_TIME).toISOString(),
    players,
    events,
  };
}
