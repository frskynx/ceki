import { isCardId, type CardId } from '../engine/cards.js';

type HandOrderStorage = Pick<Storage, 'getItem' | 'setItem'>;
type ActiveGameStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const ACTIVE_GAME_STORAGE_KEY = 'ceki:active-game-key';

export function getOrCreateActiveGameKey(storage: ActiveGameStorage, createKey: () => string): string {
  const saved = storage.getItem(ACTIVE_GAME_STORAGE_KEY);
  if (saved !== null && saved.length > 0) return saved;

  const key = createKey();
  storage.setItem(ACTIVE_GAME_STORAGE_KEY, key);
  return key;
}

export function clearActiveGameKey(storage: Pick<Storage, 'removeItem'>): void {
  storage.removeItem(ACTIVE_GAME_STORAGE_KEY);
}

export function handOrderStorageKey(gameKey: string): string {
  return `ceki:hand-order:${encodeURIComponent(gameKey)}`;
}

export function saveHandOrder(storage: HandOrderStorage, gameKey: string, cards: readonly CardId[]): void {
  storage.setItem(handOrderStorageKey(gameKey), JSON.stringify(cards));
}

export function loadHandOrder(storage: HandOrderStorage, gameKey: string): CardId[] {
  const saved = storage.getItem(handOrderStorageKey(gameKey));
  if (saved === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((card): card is CardId => typeof card === 'string' && isCardId(card));
}

export function reconcileHandOrder(saved: readonly CardId[], hand: readonly CardId[]): CardId[] {
  const available = new Set(hand);
  const seen = new Set<CardId>();
  const order: CardId[] = [];

  for (const card of saved) {
    if (available.has(card) && !seen.has(card)) {
      order.push(card);
      seen.add(card);
    }
  }
  for (const card of hand) {
    if (!seen.has(card)) {
      order.push(card);
      seen.add(card);
    }
  }
  return order;
}

export function moveHandCard(
  hand: readonly CardId[],
  card: CardId,
  target: CardId,
  placement: 'before' | 'after' = 'before',
): CardId[] {
  if (card === target || !hand.includes(card) || !hand.includes(target)) return [...hand];

  const next = hand.filter((candidate) => candidate !== card);
  const targetIndex = next.indexOf(target);
  next.splice(targetIndex + (placement === 'after' ? 1 : 0), 0, card);
  return next;
}
