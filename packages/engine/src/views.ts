import type { GameState, GameView, PublicSeatView, PublicTurnState } from './types.js';
import { buildDeck } from './cards.js';

export interface GameViewInput {
  state: GameState;
  viewerSeat: number | null;
}

const CARD_ORDER = new Map(buildDeck().map((card, index) => [card, index]));

export function buildView({ state, viewerSeat }: GameViewInput): GameView {
  const ownSeat = state.seats.find((seat) => seat.seat === viewerSeat) ?? null;
  const match = state.currentMatch;
  const players: PublicSeatView[] = state.seats.map((seat) => {
    const showHand = match !== null && (match.status === 'ended' || seat.seat === ownSeat?.seat);
    const hand = match?.hands[seat.seat] ?? [];
    const view: PublicSeatView = {
      seat: seat.seat,
      playerId: seat.playerId,
      name: seat.name,
      handCount: hand.length,
      table: match?.table[seat.seat]?.map((group) => [...group]) ?? [],
      ceki: match?.ceki[seat.seat] ?? false,
    };

    if (showHand) view.hand = [...hand].sort((left, right) => CARD_ORDER.get(left)! - CARD_ORDER.get(right)!);
    if (seat.seat === ownSeat?.seat) {
      view.pending = match?.pending?.seat === seat.seat
        ? match.pending.groups.map((group) => [...group])
        : [];
    }
    return view;
  });

  const currentResult = match === null
    ? null
    : state.matches.find((result) => result.matchIndex === match.matchIndex) ?? null;
  const turn: PublicTurnState | null = match === null
    ? null
    : {
        number: match.turn.number,
        seat: match.turn.seat,
        phase: match.turn.phase,
        ...(viewerSeat === match.turn.seat && match.turn.draw !== null
          ? { draw: { ...match.turn.draw, jago: [...match.turn.draw.jago], above: [...match.turn.draw.above] } }
          : {}),
      };

  return {
    phase: 'in_game',
    viewer: { seat: ownSeat?.seat ?? null, playerId: ownSeat?.playerId ?? null },
    status: state.status,
    players,
    match: match === null || turn === null ? null : {
      matchIndex: match.matchIndex,
      status: match.status,
      endReason: match.endReason,
      endSeat: match.endSeat,
      finisher: match.finisher,
      deckCount: match.deck.length,
      discard: [...match.discard],
      turn,
      scores: currentResult?.scores ?? null,
    },
    totals: { ...state.totals },
    reachedAt: { ...state.reachedAt },
    totalsPrev: { ...state.totalsPrev },
    overtaken: [...state.overtaken],
    winnerSeat: state.winnerSeat,
  };
}
