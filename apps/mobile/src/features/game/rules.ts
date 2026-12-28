import {
  classifyCombo,
  COMBO_POINTS,
  getCardDetails,
  isSeriActive,
  type CardId,
  type GameView,
  type TurnDraw,
} from '@ceki/engine';

export type CardMarker = 'jago' | 'target' | 'ikut';

export interface ComboSummary {
  kind: 'seri' | 'reel' | 'unknown';
  points: number;
  label: string;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SortGridGeometry {
  cols: number;
  cardWidth: number;
  cardHeight: number;
  gap: number;
}

export function pointInRect(rect: Rect | null, x: number, y: number): boolean {
  if (rect === null) return false;
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

export function sortIndexAtPoint(
  gridRect: Rect | null,
  x: number,
  y: number,
  geometry: SortGridGeometry,
  itemCount: number,
): number | null {
  if (!pointInRect(gridRect, x, y) || gridRect === null || itemCount <= 0) return null;
  const col = Math.floor((x - gridRect.x) / (geometry.cardWidth + geometry.gap));
  const row = Math.floor((y - gridRect.y) / (geometry.cardHeight + geometry.gap));
  const raw = row * geometry.cols + col;
  if (raw < 0) return 0;
  return Math.min(itemCount - 1, raw);
}

export function dragSortTargetIndex(
  fromIndex: number,
  translationX: number,
  step: number,
  itemCount: number,
): number {
  if (itemCount <= 1 || step <= 0 || fromIndex < 0 || fromIndex >= itemCount) return fromIndex;
  const delta = Math.round(translationX / step);
  return Math.max(0, Math.min(itemCount - 1, fromIndex + delta));
}

const VALUE_ORDER: Readonly<Record<string, number>> = {
  '2': 0, '3': 1, '4': 2, '5': 3, '6': 4, '7': 5, '8': 6, '9': 7, '10': 8, J: 9, Q: 10, K: 11, A: 12,
};
const SUIT_ORDER: Readonly<Record<string, number>> = { s: 0, d: 1, c: 2, h: 3 };

function sortRank(card: CardId): number {
  const rank = getCardDetails(card)?.rank;
  return rank === undefined ? 0 : VALUE_ORDER[rank] ?? 0;
}

function sortSuit(card: CardId): number {
  const suit = getCardDetails(card)?.suit;
  return suit === undefined ? 0 : SUIT_ORDER[suit] ?? 0;
}

export function sortCardsBySuit(cards: readonly CardId[]): CardId[] {
  return [...cards].sort((left, right) => sortSuit(left) - sortSuit(right) || sortRank(left) - sortRank(right));
}

export function sortCardsByValue(cards: readonly CardId[]): CardId[] {
  return [...cards].sort((left, right) => sortRank(left) - sortRank(right) || sortSuit(left) - sortSuit(right));
}

export function canLayDownSelection(selected: readonly CardId[], ownTable: readonly (readonly CardId[])[]): boolean {
  if (selected.length < 3 || new Set(selected).size !== selected.length) return false;
  const combo = classifyCombo(selected);
  if (combo === null) return false;
  if (combo.kind === 'reel' && combo.fourAce !== true && !isSeriActive(ownTable)) return false;
  return true;
}

export function lockSatisfied(
  pendingGroups: readonly (readonly CardId[])[],
  draw: TurnDraw | undefined,
): boolean {
  if (draw === undefined) return false;
  return pendingGroups.some((group) =>
    group.includes(draw.target) && draw.jago.every((card) => group.includes(card)));
}

export function reconcileHandOrder(previous: readonly CardId[], serverHand: readonly CardId[]): CardId[] {
  const serverSet = new Set(serverHand);
  const result: CardId[] = [];
  const seen = new Set<CardId>();
  for (const card of previous) {
    if (serverSet.has(card) && !seen.has(card)) {
      result.push(card);
      seen.add(card);
    }
  }
  for (const card of serverHand) {
    if (!seen.has(card)) {
      result.push(card);
      seen.add(card);
    }
  }
  return result;
}

export function toggleSelection(selectedIds: readonly CardId[], card: CardId): CardId[] {
  return selectedIds.includes(card)
    ? selectedIds.filter((candidate) => candidate !== card)
    : [...selectedIds, card];
}

export function selectedInOrder(order: readonly CardId[], selectedIds: readonly CardId[]): CardId[] {
  const selected = new Set(selectedIds);
  return order.filter((card) => selected.has(card));
}

export function reorderCard(order: readonly CardId[], card: CardId, toIndex: number): CardId[] {
  const fromIndex = order.indexOf(card);
  if (fromIndex === -1 || order.length <= 1) return [...order];
  const targetIndex = Math.max(0, Math.min(order.length - 1, toIndex));
  if (targetIndex === fromIndex) return [...order];
  const next = order.filter((candidate) => candidate !== card);
  next.splice(targetIndex, 0, card);
  return next;
}

export function moveCardByOffset(order: readonly CardId[], card: CardId, offset: number): CardId[] {
  const fromIndex = order.indexOf(card);
  if (fromIndex === -1) return [...order];
  return reorderCard(order, card, fromIndex + offset);
}

export function comboSummary(cards: readonly CardId[]): ComboSummary {
  const combo = classifyCombo(cards);
  const points = cards.reduce((total, card) => {
    const rank = getCardDetails(card)?.rank;
    if (rank === 'A') return total + COMBO_POINTS.ace;
    if (rank === 'J' || rank === 'Q' || rank === 'K') return total + COMBO_POINTS.face;
    return total + COMBO_POINTS.number;
  }, 0);
  if (combo === null) return { kind: 'unknown', points, label: 'Combo' };
  return {
    kind: combo.kind,
    points,
    label: combo.kind === 'seri' ? `Seri +${points}` : `Reel +${points}`,
  };
}

export function markerForCard(draw: TurnDraw | undefined, card: CardId): CardMarker | null {
  if (draw === undefined) return null;
  if (draw.jago.includes(card)) return 'jago';
  if (draw.target === card) return 'target';
  if (draw.above.includes(card)) return 'ikut';
  return null;
}

export function viewerPlayer(view: GameView): GameView['players'][number] | null {
  if (view.viewer.seat === null) return null;
  return view.players.find((player) => player.seat === view.viewer.seat) ?? null;
}

export function isOwnDrawPhase(view: GameView): boolean {
  const match = view.match;
  if (view.status !== 'active' || match === null || match.status !== 'running') return false;
  return match.turn.seat === view.viewer.seat && match.turn.phase === 'draw';
}

export function isOwnArrangePhase(view: GameView): boolean {
  const match = view.match;
  if (view.status !== 'active' || match === null || match.status !== 'running') return false;
  return match.turn.seat === view.viewer.seat && match.turn.phase === 'arrange';
}
