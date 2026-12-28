import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import type { ComponentProps, ReactNode } from 'react';
import { parseCard, type CardId, type GameView, type PlayerAction, type PublicSeatView, type PublicTurnState, type TurnDraw } from '@ceki/engine';
import type { RoomSeatView, ServerView, UserView } from '@ceki/shared';

import { ApiError } from '../../api/client';
import type { ApiClient } from '../../api/client';
import type { StoredSession } from '../../auth/session-store';
import { id } from '../../i18n/id';
import { GameScreen } from './GameScreen';

jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => undefined) }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('react-native-gesture-handler', () => {
  const chain = () => {
    const gesture: Record<string, () => unknown> = {};
    for (const method of ['activateAfterLongPress', 'minDistance', 'runOnJS', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) {
      gesture[method] = () => gesture;
    }
    return gesture;
  };
  return {
    Gesture: { Pan: () => chain() },
    GestureDetector: ({ children }: { children: ReactNode }) => children,
    GestureHandlerRootView: ({ children }: { children: ReactNode }) => children,
  };
});

const BASE_NOW = Date.parse('2026-12-28T00:00:00.000Z');

function card(text: string): CardId {
  const parsed = parseCard(text);
  if (!parsed.ok) throw new Error(`Invalid test card: ${text}`);
  return parsed.card;
}

function cards(list: readonly string[]): CardId[] {
  return list.map(card);
}

interface ViewOptions {
  turnPhase?: 'draw' | 'arrange';
  turnSeat?: number;
  hand?: string[];
  table?: string[][];
  pending?: string[][];
  discard?: string[];
  draw?: { target: string; jago: [string, string]; above: string[] };
  deckCount?: number;
  takeoverChallenge?: string;
}

function buildView(options: ViewOptions = {}): { view: ServerView; receivedAt: number } {
  const hand = cards(options.hand ?? ['2s', '3s', '4s', '7h', '8h']);
  const ownTable = (options.table ?? []).map(cards);
  const ownPending = (options.pending ?? []).map(cards);
  const turnSeat = options.turnSeat ?? 0;
  const turn: PublicTurnState = {
    number: 2,
    seat: turnSeat,
    phase: options.turnPhase ?? 'draw',
  };
  if (options.draw !== undefined) {
    const draw: TurnDraw = {
      kind: 'discard',
      target: card(options.draw.target),
      jago: [card(options.draw.jago[0]), card(options.draw.jago[1])],
      above: cards(options.draw.above),
    };
    turn.draw = draw;
  }

  const players: PublicSeatView[] = [
    {
      seat: 0,
      playerId: 'player-0',
      name: 'Ayu',
      handCount: hand.length,
      hand,
      table: ownTable,
      pending: ownPending,
      ceki: false,
    },
    { seat: 1, playerId: 'player-1', name: 'Budi', handCount: 9, table: [], ceki: false },
    { seat: 2, playerId: 'player-2', name: 'Rina', handCount: 9, table: [], ceki: false },
  ];
  const seats: RoomSeatView[] = [
    { seat: 0, playerId: 'player-0', name: 'Ayu', ready: true, readyNext: false, connected: true, controller: 'human' },
    { seat: 1, playerId: 'player-1', name: 'Budi', ready: true, readyNext: false, connected: true, controller: 'human' },
    { seat: 2, playerId: 'player-2', name: 'Rina', ready: true, readyNext: false, connected: true, controller: 'human' },
  ];
  const game: GameView = {
    phase: 'in_game',
    viewer: { seat: 0, playerId: 'player-0' },
    status: 'active',
    players,
    match: {
      matchIndex: 1,
      status: 'running',
      endReason: null,
      endSeat: null,
      finisher: null,
      deckCount: options.deckCount ?? 30,
      discard: cards(options.discard ?? ['5h']),
      turn,
      scores: null,
    },
    totals: { 0: 0, 1: 0, 2: 0 },
    reachedAt: { 0: 0, 1: 0, 2: 0 },
    totalsPrev: { 0: 0, 1: 0, 2: 0 },
    overtaken: [],
    winnerSeat: null,
  };
  const view: ServerView = {
    phase: 'playing',
    roomCode: '7K2P',
    viewerSeat: 0,
    seats,
    countdownEndsAt: null,
    turnDeadlineAt: new Date(BASE_NOW + 90_000).toISOString(),
    serverTime: new Date(BASE_NOW).toISOString(),
    game,
  };
  if (options.takeoverChallenge !== undefined) view.takeoverChallenge = options.takeoverChallenge;
  return { view, receivedAt: BASE_NOW };
}

type GameScreenProps = ComponentProps<typeof GameScreen>;

function createContext(overrides: {
  gameAction?: (token: string, action: PlayerAction) => Promise<void>;
  takeover?: (token: string, code: string) => Promise<void>;
} = {}) {
  const user: UserView = {
    id: 'guest-12345678',
    kind: 'guest',
    guestId: 'guest-id',
    displayName: 'Ayu',
    email: null,
    avatarUrl: null,
  };
  const session: StoredSession = { token: 'session-token', user };
  const gameAction = jest.fn(overrides.gameAction ?? (async () => undefined));
  const takeover = jest.fn(overrides.takeover ?? (async () => undefined));
  const leaveRoom = jest.fn(async () => undefined);
  const api = { gameAction, takeover, leaveRoom } as unknown as ApiClient;
  const runApi = async <T,>(operation: () => Promise<T>): Promise<T> => operation();
  const setHaptics = jest.fn(async () => undefined);
  const onExitToMenu = jest.fn();
  const props: GameScreenProps = {
    view: buildView().view,
    receivedAt: BASE_NOW,
    streamConnected: true,
    session,
    api,
    runApi,
    preferences: { haptics: false },
    setHaptics,
    onExitToMenu,
  };
  return { props, gameAction, takeover, leaveRoom, setHaptics, onExitToMenu };
}

async function press(element: ReturnType<typeof screen.getByRole>) {
  await act(async () => {
    fireEvent.press(element);
    await Promise.resolve();
  });
}

function hold(element: ReturnType<typeof screen.getByLabelText>) {
  act(() => {
    fireEvent(element, 'accessibilityAction', { nativeEvent: { actionName: 'toggle' } });
  });
}

async function action(element: ReturnType<typeof screen.getByRole>, name: string) {
  await act(async () => {
    fireEvent(element, 'accessibilityAction', { nativeEvent: { actionName: name } });
    await Promise.resolve();
  });
}

async function changeText(element: ReturnType<typeof screen.getByLabelText>, text: string) {
  await act(async () => {
    fireEvent.changeText(element, text);
  });
}

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(BASE_NOW);
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('Meja v0.5', () => {
  it('shows the shared server timer, own hand, and Deck/Discard without hint markers', () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    expect(screen.getByTestId('game-screen')).toBeTruthy();
    expect(screen.getByLabelText(id.game.timerA11y(90))).toBeTruthy();
    expect(screen.getByText(id.game.turnMine)).toBeTruthy();
    expect(screen.getByLabelText(id.game.deckA11y(30))).toBeTruthy();
    expect(screen.getByLabelText(id.game.handCardA11y('2♠'))).toBeTruthy();
    expect(screen.getByLabelText(id.game.discardCardA11y('5♥'))).toBeTruthy();
    expect(screen.queryByText(id.game.markerJago)).toBeNull();
    expect(screen.queryByText(id.game.markerTarget)).toBeNull();
    expect(screen.queryByText(id.game.markerIkut)).toBeNull();
    expect(screen.queryByText(id.game.turunkan)).toBeNull();
  });

  it('draws from Deck on the own draw phase and clears the hand selection', async () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    expect(screen.getByText(id.game.selectedCount(1))).toBeTruthy();
    await press(screen.getByRole('button', { name: id.game.deckA11y(30) }));

    expect(context.gameAction).toHaveBeenCalledWith('session-token', { type: 'draw_deck' });
    expect(screen.queryByText(id.game.selectedCount(1))).toBeNull();
  });

  it('declares exactly two manual Jago cards with a discard target', async () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('3♠')));
    const discardCard = screen.getByLabelText(id.game.discardCardA11y('5♥'));
    fireEvent.press(discardCard);
    expect(screen.getByText(id.game.targetChip('5♥'))).toBeTruthy();
    expect(context.gameAction).not.toHaveBeenCalled();

    await press(discardCard);
    expect(context.gameAction).toHaveBeenCalledWith('session-token', {
      type: 'draw_discard',
      target: card('5h'),
      jago: [card('2s'), card('3s')],
    });
  });

  it('keeps selection and target when Jago count is wrong', async () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    const discardCard = screen.getByLabelText(id.game.discardCardA11y('5♥'));
    fireEvent.press(discardCard);
    await press(discardCard);

    expect(screen.getByText(id.game.jagoToast)).toBeTruthy();
    expect(context.gameAction).not.toHaveBeenCalled();
    expect(screen.getByText(id.game.targetChip('5♥'))).toBeTruthy();
  });

  it('shows Turunkan only for a valid selected lay_down group and sends lay_down', async () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('3♠')));
    expect(screen.queryByText(id.game.turunkan)).toBeNull();
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('4♠')));
    const button = screen.getByRole('button', { name: id.game.turunkan });
    await press(button);

    expect(context.gameAction).toHaveBeenCalledWith('session-token', {
      type: 'lay_down',
      group: [card('2s'), card('3s'), card('4s')],
    });
  });

  it('keeps Turunkan hidden for an invalid selection and for a Reel without an active Seri', () => {
    const invalid = createContext();
    const invalidView = buildView({ hand: ['2s', '3s', '7h'], table: [] });
    render(<GameScreen {...invalid.props} view={invalidView.view} />);
    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('3♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('7♥')));
    expect(screen.queryByText(id.game.turunkan)).toBeNull();
  });

  it('enters select mode by holding, disables sort while selecting, and exits after unchecking all cards', () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    const firstCard = () => screen.getByLabelText(id.game.handCardA11y('2♠'));
    fireEvent.press(firstCard());
    expect(screen.queryByText(id.game.selectedCount(1))).toBeNull();
    expect(screen.getByRole('button', { name: id.game.sortBySuit }).props.accessibilityState)
      .toEqual({ disabled: false });

    hold(firstCard());
    expect(screen.getByText(id.game.selectedCount(1))).toBeTruthy();
    expect(screen.getByRole('button', { name: id.game.sortBySuit }).props.accessibilityState)
      .toEqual({ disabled: true });

    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('3♠')));
    expect(screen.getByText(id.game.jagoPill)).toBeTruthy();

    fireEvent.press(firstCard());
    expect(screen.getByText(id.game.selectedCount(1))).toBeTruthy();
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('3♠')));
    expect(screen.queryByText(id.game.selectedCount(1))).toBeNull();
    expect(screen.getByRole('button', { name: id.game.sortBySuit }).props.accessibilityState)
      .toEqual({ disabled: false });
  });

  it('cycles one-shot hand auto-sort suit, value, then original order and appends new cards right', () => {
    const context = createContext();
    const initial = buildView({ hand: ['2s', 'As', '10h', '3s'] });
    const rendered = render(<GameScreen {...context.props} view={initial.view} />);
    const labels = () => screen
      .getAllByLabelText(/^Kartu .* di tangan$/)
      .map((node) => node.props.accessibilityLabel as string);

    expect(labels()).toEqual([
      id.game.handCardA11y('2♠'),
      id.game.handCardA11y('A♠'),
      id.game.handCardA11y('10♥'),
      id.game.handCardA11y('3♠'),
    ]);

    fireEvent.press(screen.getByRole('button', { name: id.game.sortBySuit }));
    expect(labels()).toEqual([
      id.game.handCardA11y('2♠'),
      id.game.handCardA11y('3♠'),
      id.game.handCardA11y('A♠'),
      id.game.handCardA11y('10♥'),
    ]);

    fireEvent.press(screen.getByRole('button', { name: id.game.sortByValue }));
    expect(labels()).toEqual([
      id.game.handCardA11y('2♠'),
      id.game.handCardA11y('3♠'),
      id.game.handCardA11y('10♥'),
      id.game.handCardA11y('A♠'),
    ]);

    const withNewCard = buildView({ hand: ['2s', 'As', '10h', '3s', '5d'] });
    rendered.rerender(<GameScreen {...context.props} view={withNewCard.view} />);
    expect(labels()).toEqual([
      id.game.handCardA11y('2♠'),
      id.game.handCardA11y('3♠'),
      id.game.handCardA11y('10♥'),
      id.game.handCardA11y('A♠'),
      id.game.handCardA11y('5♦'),
    ]);

    fireEvent.press(screen.getByRole('button', { name: id.game.sortReset }));
    expect(labels()).toEqual([
      id.game.handCardA11y('2♠'),
      id.game.handCardA11y('A♠'),
      id.game.handCardA11y('10♥'),
      id.game.handCardA11y('3♠'),
      id.game.handCardA11y('5♦'),
    ]);
  });

  it('allows four Aces and gates other Reels on the player own final Seri', () => {
    const aces = createContext();
    const acesView = buildView({ hand: ['As', 'Ah', 'Ad', 'Ac', '7h'], table: [] });
    const rendered = render(<GameScreen {...aces.props} view={acesView.view} />);
    hold(screen.getByLabelText(id.game.handCardA11y('A♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('A♥')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('A♦')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('A♣')));
    expect(screen.getByRole('button', { name: id.game.turunkan })).toBeTruthy();
    rendered.unmount();

    const withoutSeri = createContext();
    const reelView = buildView({ hand: ['2s', '2h', '2d', '7h'], table: [] });
    const second = render(<GameScreen {...withoutSeri.props} view={reelView.view} />);
    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('2♥')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('2♦')));
    expect(screen.queryByText(id.game.turunkan)).toBeNull();
    second.unmount();

    const withSeri = createContext();
    const withTableView = buildView({ hand: ['2s', '2h', '2d', '7h'], table: [['3s', '4s', '5s']] });
    render(<GameScreen {...withSeri.props} view={withTableView.view} />);
    hold(screen.getByLabelText(id.game.handCardA11y('2♠')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('2♥')));
    fireEvent.press(screen.getByLabelText(id.game.handCardA11y('2♦')));
    expect(screen.getByRole('button', { name: id.game.turunkan })).toBeTruthy();
  });
});

describe('Sheet Susun', () => {
  it('shows private markers, keeps the sheet open on lock_violated, and keeps selection/pending intact', async () => {
    const context = createContext({
      gameAction: async () => {
        throw new ApiError('lock_violated');
      },
    });
    const arrange = buildView({
      turnPhase: 'arrange',
      hand: ['2s', '3s', '4s', '5s', '7h'],
      pending: [['6s', '7s', '8s']],
      discard: ['5h'],
      draw: { target: '4s', jago: ['2s', '3s'], above: ['5s'] },
    });
    render(<GameScreen {...context.props} view={arrange.view} />);

    const sheet = within(screen.getByTestId('sheet-susun'));
    expect(sheet.getByText(id.game.sheetTitle)).toBeTruthy();
    expect(sheet.getByLabelText(id.game.timerA11y(90))).toBeTruthy();
    expect(screen.getAllByLabelText(id.game.timerA11y(90)).length).toBe(2);
    expect(sheet.getByLabelText(`${id.game.handCardA11y('2♠')}, ${id.game.markerJagoA11y}`)).toBeTruthy();
    expect(sheet.getByLabelText(`${id.game.handCardA11y('4♠')}, ${id.game.markerTargetA11y}`)).toBeTruthy();
    expect(sheet.getByLabelText(`${id.game.handCardA11y('5♠')}, ${id.game.markerIkutA11y}`)).toBeTruthy();
    expect(sheet.getByText(id.game.mustDrop)).toBeTruthy();
    expect(sheet.queryByLabelText(id.common.close)).toBeNull();

    const finishDisabled = sheet.getByRole('button', { name: id.game.finishDisabled });
    expect(finishDisabled.props.accessibilityState).toEqual({ disabled: true });

    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('7♥')));
    const finish = sheet.getByRole('button', { name: id.game.finishAction('7♥') });
    await press(finish);

    expect(context.gameAction).toHaveBeenCalledWith('session-token', { type: 'discard', card: card('7h') });
    expect(sheet.getByText('Seri +3')).toBeTruthy();
    expect(sheet.getByRole('button', { name: id.game.finishAction('7♥') })).toBeTruthy();
    expect(await screen.findByText('Jago & target harus turun dulu')).toBeTruthy();
  });

  it('keeps Selesai & buang disabled unless exactly one hand card is selected', () => {
    const context = createContext();
    const arrange = buildView({
      turnPhase: 'arrange',
      hand: ['2s', '3s', '4s', '7h', '8h'],
    });
    render(<GameScreen {...context.props} view={arrange.view} />);

    const sheet = within(screen.getByTestId('sheet-susun'));
    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('7♥')));
    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('8♥')));
    expect(sheet.getByText(id.game.selectedCount(2))).toBeTruthy();
    expect(sheet.getByRole('button', { name: id.game.finishDisabled }).props.accessibilityState)
      .toEqual({ disabled: true });

    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('8♥')));
    expect(sheet.getByRole('button', { name: id.game.finishAction('7♥') }).props.accessibilityState)
      .toEqual({ disabled: false });
  });

  it('provides one-shot auto-sort in Sheet Susun and disables it while a card is selected', () => {
    const context = createContext();
    const arrange = buildView({
      turnPhase: 'arrange',
      hand: ['2s', 'As', '10h', '3s'],
    });
    render(<GameScreen {...context.props} view={arrange.view} />);

    const sheet = within(screen.getByTestId('sheet-susun'));
    const sortButton = sheet.getByRole('button', { name: id.game.sortBySuit });
    expect(sortButton.props.accessibilityState).toEqual({ disabled: false });
    fireEvent.press(sortButton);
    expect(sheet.getByRole('button', { name: id.game.sortByValue })).toBeTruthy();

    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('2♠')));
    expect(sheet.getByRole('button', { name: id.game.sortByValue }).props.accessibilityState)
      .toEqual({ disabled: true });
    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('2♠')));
    expect(sheet.getByRole('button', { name: id.game.sortByValue }).props.accessibilityState)
      .toEqual({ disabled: false });
  });

  it('marks the Jago/target lock done and supports accessible return-to-hand and move-to-combo actions', async () => {
    const context = createContext();
    const arrange = buildView({
      turnPhase: 'arrange',
      hand: ['5s', '7h', '8h', '9h'],
      pending: [['2s', '3s', '4s']],
      discard: ['5h'],
      draw: { target: '4s', jago: ['2s', '3s'], above: ['5s'] },
    });
    render(<GameScreen {...context.props} view={arrange.view} />);

    const sheet = within(screen.getByTestId('sheet-susun'));
    expect(sheet.getByText(id.game.lockDone)).toBeTruthy();
    const tile = sheet.getByLabelText(new RegExp('^Seri \\+3'));
    await action(tile, 'returnToHand');
    expect(context.gameAction).toHaveBeenCalledWith('session-token', { type: 'table_set', groups: [] });

    jest.mocked(context.gameAction).mockClear();
    fireEvent.press(sheet.getByLabelText(new RegExp('^Kartu 5♠ di tangan')));
    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('7♥')));
    fireEvent.press(sheet.getByLabelText(id.game.handCardA11y('8♥')));
    const selectedCard = sheet.getByLabelText(id.game.handCardA11y('7♥'));
    await action(selectedCard, 'moveToCombo');
    expect(context.gameAction).toHaveBeenCalledWith('session-token', {
      type: 'table_set',
      groups: [
        [card('2s'), card('3s'), card('4s')],
        [card('5s'), card('7h'), card('8h')],
      ],
    });
  });
});

describe('takeover overlay', () => {
  it('requires 4 characters, shows the exact wrong-code message, and hides only when control returns', async () => {
    const context = createContext({
      takeover: async () => {
        throw new ApiError('takeover_code_invalid');
      },
    });
    const takeoverView = buildView({ takeoverChallenge: 'A1B2' });
    const rendered = render(<GameScreen {...context.props} view={takeoverView.view} />);

    expect(screen.getByText(id.game.takeoverText)).toBeTruthy();
    expect(screen.getByLabelText('Kode: A1B2')).toBeTruthy();
    const submit = screen.getByRole('button', { name: id.game.takeoverSubmit });
    expect(submit.props.accessibilityState).toEqual({ disabled: true });
    const input = screen.getByLabelText(id.game.takeoverInputLabel);
    await changeText(input, 'ab1');
    expect(screen.getByRole('button', { name: id.game.takeoverSubmit }).props.accessibilityState).toEqual({ disabled: true });
    await changeText(input, 'a1b2');
    const enabledSubmit = screen.getByRole('button', { name: id.game.takeoverSubmit });
    expect(enabledSubmit.props.accessibilityState).toEqual({ disabled: false });
    await press(enabledSubmit);

    expect(context.takeover).toHaveBeenCalledWith('session-token', 'A1B2');
    expect(await screen.findByText(id.game.takeoverWrong)).toBeTruthy();
    expect(screen.getByText(id.game.takeoverText)).toBeTruthy();

    const recovered = buildView();
    rendered.rerender(<GameScreen {...context.props} view={recovered.view} />);
    expect(screen.queryByTestId('takeover-overlay')).toBeNull();
  });
});

describe('reconnect and settings', () => {
  it('shows the reconnect banner on Meja and inside Sheet Susun', () => {
    const context = createContext();
    const arrange = buildView({ turnPhase: 'arrange' });
    render(<GameScreen {...context.props} view={arrange.view} streamConnected={false} />);
    expect(screen.getAllByText(id.game.reconnecting).length).toBeGreaterThanOrEqual(2);
    expect(within(screen.getByTestId('sheet-susun')).getByText(id.game.reconnecting)).toBeTruthy();
  });

  it('restores Sheet Susun, pending, and private markers from the reconnect snapshot mid-arrange', () => {
    const context = createContext();
    const beforeReconnect = buildView({
      turnPhase: 'draw',
      hand: ['5s', '7h', '8h', '9h'],
      pending: [],
    });
    const rendered = render(<GameScreen {...context.props} view={beforeReconnect.view} streamConnected={false} />);
    expect(screen.queryByTestId('sheet-susun')).toBeNull();
    expect(screen.getByText(id.game.reconnecting)).toBeTruthy();

    const restored = buildView({
      turnPhase: 'arrange',
      hand: ['5s', '7h', '8h', '9h'],
      pending: [['2s', '3s', '4s']],
      draw: { target: '4s', jago: ['2s', '3s'], above: ['5s'] },
    });
    rendered.rerender(<GameScreen {...context.props} view={restored.view} streamConnected />);

    const sheet = within(screen.getByTestId('sheet-susun'));
    expect(sheet.getByText(id.game.sheetTitle)).toBeTruthy();
    expect(sheet.getByText('Seri +3')).toBeTruthy();
    expect(sheet.getByText(id.game.lockDone)).toBeTruthy();
    expect(sheet.getByLabelText(`${id.game.handCardA11y('5♠')}, ${id.game.markerIkutA11y}`)).toBeTruthy();
    expect(screen.queryByText(id.game.reconnecting)).toBeNull();
  });

  it('has in-game settings with haptics, room, match, and exit confirmation without leaving the seat', async () => {
    const context = createContext();
    render(<GameScreen {...context.props} />);

    await press(screen.getByRole('button', { name: id.game.settings }));
    const settings = within(screen.getByTestId('game-settings'));
    expect(settings.getByText(id.game.vibration)).toBeTruthy();
    expect(settings.getByText('7K2P')).toBeTruthy();
    expect(settings.getByText('Match ke-1')).toBeTruthy();
    expect(settings.queryByText(/audio|musik|bahasa|riwayat skor/i)).toBeNull();

    await act(async () => {
      fireEvent(settings.getByRole('switch', { name: id.game.vibration }), 'valueChange', false);
      await Promise.resolve();
    });
    expect(context.setHaptics).toHaveBeenCalledWith(false);

    await press(settings.getByRole('button', { name: id.game.exitMatch }));
    expect(screen.getByText(id.game.exitTitle)).toBeTruthy();
    await press(screen.getByRole('button', { name: id.common.cancel }));
    expect(screen.queryByText(id.game.exitTitle)).toBeNull();
    expect(context.onExitToMenu).not.toHaveBeenCalled();

    await press(settings.getByRole('button', { name: id.game.exitMatch }));
    await press(screen.getByRole('button', { name: id.game.exitConfirm }));
    expect(context.onExitToMenu).toHaveBeenCalledTimes(1);
    expect(context.leaveRoom).not.toHaveBeenCalled();
  });
});
