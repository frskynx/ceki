import {
  applyGameEvent,
  buildDeck,
  buildView,
  createInitialGameState,
  createPlayerEvent,
  nextStarterSeat,
  type CardId,
  type EngineResult,
  type GameEvent,
  type GamePlayer,
  type GameRecord,
  type GameState,
  type PlayerAction,
  type RandomIndex,
} from '@ceki/engine';
import type { ServerView } from '@ceki/shared';

export type LocalPlayerCount = 3 | 4;

export interface LocalAiSession {
  record: GameRecord;
  state: GameState;
}

export function shuffledDeck(randomIndex: RandomIndex): CardId[] {
  const deck = buildDeck();
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1);
    if (!Number.isInteger(swapIndex) || swapIndex < 0 || swapIndex > index) {
      throw new RangeError('Random index is out of bounds.');
    }
    const card = deck[index]!;
    deck[index] = deck[swapIndex]!;
    deck[swapIndex] = card;
  }
  return deck;
}

export function chooseEasyBotAction(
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
  if (match.turn.draw !== null) return { ok: false, error: 'wrong_phase' };
  const hand = match.hands[match.turn.seat] ?? [];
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
  const card = hand[index];
  if (card === undefined) return { ok: false, error: 'invalid_random' };
  return { ok: true, value: { type: 'discard', card } };
}

export function localPlayers(
  playerCount: LocalPlayerCount,
  humanName: string,
  botName: (seat: number) => string,
): GamePlayer[] {
  return Array.from({ length: playerCount }, (_, seat) => ({
    seat,
    playerId: seat === 0 ? 'local-human' : `local-bot-${seat}`,
    name: seat === 0 ? humanName : botName(seat),
  }));
}

function appendEvent(session: LocalAiSession, event: GameEvent): EngineResult<LocalAiSession> {
  const applied = applyGameEvent(session.state, event);
  if (!applied.ok) return applied;
  return {
    ok: true,
    value: {
      state: applied.value,
      record: { ...session.record, events: [...session.record.events, event] },
    },
  };
}

export function advanceBotTurns(
  session: LocalAiSession,
  humanSeat: number,
  randomIndex: RandomIndex,
  at: string,
): EngineResult<LocalAiSession> {
  let current = session;
  for (let guard = 0; guard < 1000; guard += 1) {
    const match = current.state.currentMatch;
    if (current.state.status !== 'active' || match === null || match.status !== 'running') {
      return { ok: true, value: current };
    }
    if (match.turn.seat === humanSeat) return { ok: true, value: current };
    const action = chooseEasyBotAction(current.state, randomIndex);
    if (!action.ok) return action;
    const event = createPlayerEvent(current.state, match.turn.seat, action.value, at);
    if (!event.ok) return event;
    const next = appendEvent(current, event.value);
    if (!next.ok) return next;
    current = next.value;
  }
  return { ok: false, error: 'invalid_event' };
}

export function createLocalAiSession(
  players: readonly GamePlayer[],
  randomIndex: RandomIndex,
  at: string,
  deckFactory: () => CardId[] = () => shuffledDeck(randomIndex),
): EngineResult<LocalAiSession> {
  const initial = createInitialGameState(players);
  if (!initial.ok) return initial;
  const event: Extract<GameEvent, { type: 'match_started' }> = {
    type: 'match_started',
    matchIndex: 1,
    starterSeat: 0,
    deck: deckFactory(),
    at,
  };
  const base: LocalAiSession = {
    state: initial.value,
    record: {
      schemaVersion: 1,
      gameId: `local-${at}`,
      createdAt: at,
      players: players.map((player) => ({ ...player })),
      events: [],
    },
  };
  const started = appendEvent(base, event);
  if (!started.ok) return started;
  return advanceBotTurns(started.value, 0, randomIndex, at);
}

export function applyLocalAction(
  session: LocalAiSession,
  humanSeat: number,
  action: PlayerAction,
  randomIndex: RandomIndex,
  at: string,
): EngineResult<LocalAiSession> {
  const match = session.state.currentMatch;
  if (session.state.status !== 'active' || match === null || match.status !== 'running') {
    return { ok: false, error: 'game_not_active' };
  }
  if (match.turn.seat !== humanSeat) return { ok: false, error: 'not_your_turn' };
  const event = createPlayerEvent(session.state, humanSeat, action, at);
  if (!event.ok) return event;
  const appended = appendEvent(session, event.value);
  if (!appended.ok) return appended;
  return advanceBotTurns(appended.value, humanSeat, randomIndex, at);
}

export function startNextLocalMatch(
  session: LocalAiSession,
  humanSeat: number,
  randomIndex: RandomIndex,
  at: string,
  deckFactory: () => CardId[] = () => shuffledDeck(randomIndex),
): EngineResult<LocalAiSession> {
  const match = session.state.currentMatch;
  if (session.state.status !== 'active' || match === null) {
    return { ok: false, error: 'game_not_active' };
  }
  if (match.status !== 'ended') return { ok: false, error: 'match_not_ended' };
  const event: Extract<GameEvent, { type: 'match_started' }> = {
    type: 'match_started',
    matchIndex: match.matchIndex + 1,
    starterSeat: nextStarterSeat(session.state),
    deck: deckFactory(),
    at,
  };
  const appended = appendEvent(session, event);
  if (!appended.ok) return appended;
  return advanceBotTurns(appended.value, humanSeat, randomIndex, at);
}

export function buildLocalServerView(
  session: LocalAiSession,
  viewerSeat: number,
  serverTime: string,
): ServerView {
  return {
    phase: session.state.currentMatch?.status === 'ended' ? 'results' : 'playing',
    roomCode: null,
    viewerSeat,
    seats: session.state.seats.map((seat) => ({
      seat: seat.seat,
      playerId: seat.playerId,
      name: seat.name,
      ready: true,
      readyNext: false,
      connected: true,
      controller: seat.seat === viewerSeat ? 'human' : 'bot',
    })),
    countdownEndsAt: null,
    turnDeadlineAt: null,
    serverTime,
    game: buildView({ state: session.state, viewerSeat }),
  };
}
