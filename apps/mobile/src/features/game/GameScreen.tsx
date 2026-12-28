import { DEFAULT_RULES, TAKEOVER_CODE_LENGTH, type CardId, type PlayerAction } from '@ceki/engine';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ApiClient } from '../../api/client';
import { ApiError } from '../../api/client';
import type { ServerView } from '@ceki/shared';
import type { StoredSession } from '../../auth/session-store';
import type { DevicePreferences } from '../../storage/preferences';
import { id, messageForApiError } from '../../i18n/id';
import {
  colors,
  elevation,
  fontFamily,
  motion,
  radii,
  sizes,
  spacing,
  strokes,
  textSize,
  touch,
} from '../../theme/tokens';
import { ActionButton } from '../../components/ActionButton';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { GameIcon } from '../../components/GameIcon';
import { CardBack } from '../../components/game/PlayingCard';
import { ConnectionBanner } from '../../components/game/ConnectionBanner';
import { DiscardRail } from '../../components/game/DiscardRail';
import { GameSettingsSheet } from '../../components/game/GameSettingsSheet';
import { HandTray } from '../../components/game/HandTray';
import { SeatTile } from '../../components/game/SeatTile';
import { SheetSusun } from '../../components/game/SheetSusun';
import { TableBar } from '../../components/game/TableBar';
import { TakeoverOverlay } from '../../components/game/TakeoverOverlay';
import { TimerBadge } from '../../components/game/TimerBadge';
import { Toast, type ToastVariant } from '../../components/game/Toast';
import {
  canLayDownSelection,
  isOwnArrangePhase,
  isOwnDrawPhase,
  moveCardByOffset,
  reconcileHandOrder,
  reorderCard,
  selectedInOrder,
  sortCardsBySuit,
  sortCardsByValue,
  toggleSelection,
  viewerPlayer,
} from './rules';

interface GameScreenProps {
  view: ServerView;
  receivedAt: number;
  streamConnected: boolean;
  session: StoredSession;
  api: ApiClient;
  runApi: <T>(operation: () => Promise<T>) => Promise<T>;
  preferences: DevicePreferences;
  setHaptics: (enabled: boolean) => Promise<void>;
  onExitToMenu: () => void;
  localMode?: boolean;
  exitBody?: string;
}

interface ToastState {
  message: string;
  variant: ToastVariant;
}

const SEAT_COLORS = [colors.seatYellow, colors.seatRed, colors.seatLime, colors.seatBlue];

export function GameScreen({
  view,
  receivedAt,
  streamConnected,
  session,
  api,
  runApi,
  preferences,
  setHaptics,
  onExitToMenu,
  localMode = false,
  exitBody,
}: GameScreenProps) {
  const game = view.game;
  const match = game?.match ?? null;
  const ownPlayer = game === null ? null : viewerPlayer(game);
  const ownSeatRow = view.seats.find((seat) => seat.seat === view.viewerSeat) ?? null;
  const ownHand = ownPlayer?.hand ?? [];
  const ownHandKey = ownHand.join('|');
  const discard = match?.discard ?? [];
  const discardKey = discard.join('|');
  const pendingGroups = ownPlayer?.pending ?? [];
  const viewerSeat = view.viewerSeat ?? game?.viewer.seat ?? null;
  const ownTable = ownPlayer?.table ?? [];
  const ownDrawPhase = game !== null && isOwnDrawPhase(game);
  const ownArrangePhase = game !== null && isOwnArrangePhase(game);
  const matchRunning = game !== null && game.status === 'active' && match !== null && match.status === 'running';
  const canSelectHand = matchRunning && !ownArrangePhase;
  const draw = match?.turn.draw;
  const takeoverChallenge = view.takeoverChallenge;
  const takeoverVisible = typeof takeoverChallenge === 'string' && takeoverChallenge.length > 0;

  const [handOrder, setHandOrder] = useState<CardId[]>(ownHand);
  const [sortStage, setSortStage] = useState<0 | 1 | 2>(0);
  const [selectedIds, setSelectedIds] = useState<CardId[]>([]);
  const [selectedTarget, setSelectedTarget] = useState<CardId | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [busy, setBusy] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [quickExitVisible, setQuickExitVisible] = useState(false);
  const [takeoverBusy, setTakeoverBusy] = useState(false);
  const [takeoverError, setTakeoverError] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baseOrderRef = useRef<CardId[]>(ownHand);

  useEffect(() => {
    baseOrderRef.current = reconcileHandOrder(baseOrderRef.current, ownHand);
    setHandOrder((previous) => {
      const next = reconcileHandOrder(previous, ownHand);
      if (next.length === previous.length && next.every((card, index) => card === previous[index])) {
        return previous;
      }
      return next;
    });
  }, [ownHandKey]);

  useEffect(() => {
    setSelectedIds((previous) => {
      const handSet = new Set(ownHand);
      const next = previous.filter((card) => handSet.has(card));
      return next.length === previous.length ? previous : next;
    });
  }, [ownHandKey]);

  useEffect(() => {
    if (selectedTarget !== null && !discard.includes(selectedTarget)) setSelectedTarget(null);
  }, [discardKey, selectedTarget]);

  useEffect(() => {
    if (!ownDrawPhase && selectedTarget !== null) setSelectedTarget(null);
  }, [ownDrawPhase, selectedTarget]);

  useEffect(() => {
    if (ownArrangePhase) setSelectedIds([]);
  }, [ownArrangePhase]);

  useEffect(() => {
    if (!matchRunning) {
      setSelectedIds([]);
      setSelectedTarget(null);
    }
  }, [matchRunning]);

  useEffect(() => {
    if (!takeoverVisible) setTakeoverError('');
    else setSettingsVisible(false);
  }, [takeoverVisible]);

  useEffect(() => () => {
    if (toastTimer.current !== null) clearTimeout(toastTimer.current);
  }, []);

  const clearToast = useCallback(() => {
    if (toastTimer.current !== null) {
      clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'error') => {
    if (toastTimer.current !== null) clearTimeout(toastTimer.current);
    setToast({ message, variant });
    toastTimer.current = setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, motion.toast);
  }, []);

  const haptic = useCallback(() => {
    if (preferences.haptics) void Haptics.selectionAsync().catch(() => undefined);
  }, [preferences.haptics]);

  const runAction = useCallback(async (action: PlayerAction): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    try {
      await runApi(() => api.gameAction(session.token, action));
      return true;
    } catch (error) {
      showToast(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
      return false;
    } finally {
      setBusy(false);
    }
  }, [api, busy, runApi, session.token, showToast]);

  const selectedHandCards = useMemo(
    () => selectedInOrder(handOrder, selectedIds),
    [handOrder, selectedIds],
  );
  const canShowLayDown = matchRunning && !ownArrangePhase && ownSeatRow?.controller !== 'bot' &&
    selectedHandCards.length >= 3 && canLayDownSelection(selectedHandCards, ownTable);

  const toggleCardSelection = useCallback((card: CardId) => {
    if (busy || !canSelectHand || takeoverVisible) return;
    haptic();
    clearToast();
    setSelectedIds((previous) => toggleSelection(previous, card));
  }, [busy, canSelectHand, clearToast, haptic, takeoverVisible]);

  const handleCardTap = useCallback((card: CardId) => {
    if (selectedIds.length === 0) return;
    toggleCardSelection(card);
  }, [selectedIds.length, toggleCardSelection]);

  const handleCardHold = useCallback((card: CardId) => {
    toggleCardSelection(card);
  }, [toggleCardSelection]);

  const handleMoveCard = useCallback((card: CardId, offset: number) => {
    if (busy) return;
    const next = moveCardByOffset(handOrder, card, offset);
    if (next.length === handOrder.length && next.every((candidate, index) => candidate === handOrder[index])) return;
    haptic();
    clearToast();
    baseOrderRef.current = next;
    setHandOrder(next);
    setSortStage(0);
  }, [busy, clearToast, handOrder, haptic]);

  const handleReorderCard = useCallback((card: CardId, toIndex: number) => {
    const next = reorderCard(handOrder, card, toIndex);
    if (next.length === handOrder.length && next.every((candidate, index) => candidate === handOrder[index])) return;
    baseOrderRef.current = next;
    setHandOrder(next);
    setSortStage(0);
  }, [handOrder]);

  const sortLabel = sortStage === 0
    ? id.game.sortBySuit
    : sortStage === 1 ? id.game.sortByValue : id.game.sortReset;

  const handleSort = useCallback(() => {
    if (!matchRunning || busy || takeoverVisible || selectedIds.length > 0) return;
    haptic();
    clearToast();
    if (sortStage === 0) {
      setHandOrder(sortCardsBySuit(handOrder));
      setSortStage(1);
      return;
    }
    if (sortStage === 1) {
      setHandOrder(sortCardsByValue(handOrder));
      setSortStage(2);
      return;
    }
    setHandOrder(reconcileHandOrder(baseOrderRef.current, ownHand));
    setSortStage(0);
  }, [busy, clearToast, handOrder, haptic, matchRunning, ownHand, selectedIds.length, sortStage, takeoverVisible]);

  const handleLayDown = useCallback(async () => {
    if (!canShowLayDown || busy) return;
    haptic();
    clearToast();
    const group = selectedInOrder(handOrder, selectedIds);
    const ok = await runAction({ type: 'lay_down', group });
    if (ok) setSelectedIds([]);
  }, [busy, canShowLayDown, clearToast, haptic, handOrder, runAction, selectedIds]);

  const handleDeckPress = useCallback(async () => {
    if (busy || game === null || !ownDrawPhase || match === null || match.deckCount === 0) return;
    haptic();
    clearToast();
    const ok = await runAction({ type: 'draw_deck' });
    if (ok) {
      setSelectedIds([]);
      setSelectedTarget(null);
    }
  }, [busy, clearToast, game, haptic, match, ownDrawPhase, runAction]);

  const handleDiscardCardPress = useCallback(async (card: CardId) => {
    if (busy || !ownDrawPhase || takeoverVisible) return;
    haptic();
    clearToast();
    if (selectedTarget !== card) {
      setSelectedTarget(card);
      return;
    }
    const jago = selectedInOrder(handOrder, selectedIds);
    if (jago.length !== 2) {
      showToast(id.game.jagoToast);
      return;
    }
    const ok = await runAction({
      type: 'draw_discard',
      target: card,
      jago: [jago[0]!, jago[1]!],
    });
    if (ok) {
      setSelectedTarget(null);
      setSelectedIds([]);
    }
  }, [busy, clearToast, handOrder, haptic, ownDrawPhase, runAction, selectedIds, selectedTarget, showToast, takeoverVisible]);

  const handleMoveSelectedToCombo = useCallback(async (cards: CardId[]): Promise<boolean> => {
    if (cards.length === 0 || busy) return false;
    clearToast();
    const groups = [...pendingGroups.map((group) => [...group]), cards];
    return runAction({ type: 'table_set', groups });
  }, [busy, clearToast, pendingGroups, runAction]);

  const handleReturnGroup = useCallback(async (index: number): Promise<boolean> => {
    if (busy) return false;
    clearToast();
    const groups = pendingGroups.filter((_, groupIndex) => groupIndex !== index).map((group) => [...group]);
    return runAction({ type: 'table_set', groups });
  }, [busy, clearToast, pendingGroups, runAction]);

  const handleDiscard = useCallback(async (card: CardId): Promise<boolean> => {
    if (busy) return false;
    clearToast();
    return runAction({ type: 'discard', card });
  }, [busy, clearToast, runAction]);

  const handleTakeover = useCallback(async (code: string) => {
    if (takeoverBusy) return;
    setTakeoverBusy(true);
    setTakeoverError('');
    try {
      await runApi(() => api.takeover(session.token, code));
    } catch (error) {
      if (error instanceof ApiError && error.code === 'takeover_code_invalid') {
        setTakeoverError(id.game.takeoverWrong);
      } else {
        setTakeoverError(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
      }
    } finally {
      setTakeoverBusy(false);
    }
  }, [api, runApi, session.token, takeoverBusy]);

  const toggleHaptics = useCallback((enabled: boolean) => {
    void setHaptics(enabled).catch(() => showToast(id.errors.generic));
    if (enabled) void Haptics.selectionAsync().catch(() => undefined);
  }, [setHaptics, showToast]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (takeoverVisible || ownArrangePhase || settingsVisible) return true;
      if (quickExitVisible) {
        setQuickExitVisible(false);
        return true;
      }
      setQuickExitVisible(true);
      return true;
    });
    return () => subscription.remove();
  }, [ownArrangePhase, quickExitVisible, settingsVisible, takeoverVisible]);

  const ownName = ownSeatRow?.name ?? session.user.displayName;
  const ownScore = viewerSeat === null ? 0 : game?.totals[viewerSeat] ?? 0;
  const opponents = view.seats.filter((seat) => seat.seat !== viewerSeat).sort((a, b) => a.seat - b.seat);
  const turnSeatRow = match === null ? null : view.seats.find((seat) => seat.seat === match.turn.seat) ?? null;
  const ownTurn = match !== null && match.turn.seat === viewerSeat;
  const turnName = ownTurn ? id.game.turnMine : id.game.turnOther(turnSeatRow?.name ?? '');
  const phaseLabel = match?.turn.phase === 'arrange' ? id.game.phaseArrange : id.game.phaseDraw;
  const deckCount = match?.deckCount ?? 0;
  const canDrawDeck = ownDrawPhase && deckCount > 0 && !busy && ownSeatRow?.controller !== 'bot';
  const sheetVisible = ownArrangePhase && !takeoverVisible && game !== null;

  return (
    <SafeAreaView testID="game-screen" style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
      <View style={styles.root}>
        <View style={styles.topBar}>
          {!streamConnected ? (
            <ConnectionBanner style={styles.topBanner} />
          ) : (
            <View
              accessible
              accessibilityLabel={`${turnName}, ${phaseLabel}`}
              style={[styles.turnPill, ownTurn && styles.turnPillMine]}
            >
              {ownTurn ? (
                <GameIcon name="pointer" size={12} color={colors.ink} />
              ) : (
                <View
                  style={[
                    styles.turnDot,
                    { backgroundColor: SEAT_COLORS[(turnSeatRow?.seat ?? 0) % SEAT_COLORS.length] ?? colors.seatBlue },
                  ]}
                />
              )}
              <Text numberOfLines={1} style={styles.turnText}>{turnName}</Text>
              <View style={styles.turnDivider} />
              <Text numberOfLines={1} style={styles.phaseText}>{phaseLabel}</Text>
            </View>
          )}
          <TimerBadge
            deadlineAt={view.turnDeadlineAt}
            serverTime={view.serverTime}
            receivedAt={receivedAt}
          />
          {streamConnected && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={id.game.deckA11y(deckCount)}
              accessibilityState={{ disabled: !canDrawDeck }}
              disabled={!canDrawDeck}
              onPress={() => void handleDeckPress()}
              style={({ pressed }) => [
                styles.deckButton,
                !ownTurn && styles.deckIdle,
                pressed && canDrawDeck && styles.pressed,
              ]}
            >
              <CardBack width={sizes.card.deckMini.width} height={sizes.card.deckMini.height} />
              <Text style={styles.deckLabel}>{id.game.deck}</Text>
              <Text style={styles.deckCount}>{deckCount}</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={id.game.settings}
            onPress={() => setSettingsVisible(true)}
            style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}
          >
            <GameIcon name="settings" size={18} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.seatRow}>
          {opponents.map((seat) => (
            <SeatTile
              key={seat.seat}
              seat={seat}
              player={game?.players.find((player) => player.seat === seat.seat) ?? null}
              score={game?.totals[seat.seat] ?? 0}
              isTurn={matchRunning && match?.turn.seat === seat.seat}
              isSelf={false}
            />
          ))}
        </View>

        <View style={styles.mat}>
          <View style={styles.surface}>
            <DiscardRail
              discard={discard}
              selectedTarget={selectedTarget}
              canSelect={ownDrawPhase && !busy && !takeoverVisible}
              onCardPress={(card) => void handleDiscardCardPress(card)}
            />
            <TableBar seats={view.seats} players={game?.players ?? []} viewerSeat={viewerSeat} />
          </View>
        </View>

        {canShowLayDown && (
          <View style={styles.actionArea}>
            <ActionButton
              label={id.game.turunkan}
              onPress={() => void handleLayDown()}
              disabled={busy}
              style={styles.layDownButton}
            />
          </View>
        )}

        <HandTray
          name={ownName}
          cards={handOrder}
          selectedIds={selectedIds}
          score={ownScore}
          enabled={matchRunning && !takeoverVisible}
          canSelect={canSelectHand && !takeoverVisible}
          selectMode={selectedIds.length > 0}
          jagoMode={ownDrawPhase}
          canLayDown={canShowLayDown}
          sortLabel={sortLabel}
          sortDisabled={selectedIds.length > 0 || !matchRunning || busy || takeoverVisible || ownArrangePhase}
          onCardTap={handleCardTap}
          onCardHold={handleCardHold}
          onMoveCard={handleMoveCard}
          onLayDown={() => void handleLayDown()}
          onSort={handleSort}
        />

        {toast !== null && !sheetVisible && !takeoverVisible && (
          <View
            pointerEvents="none"
            style={[styles.toastWrap, { bottom: sizes.hand.trayHeight + (canShowLayDown ? sizes.actionArea.height : 0) + spacing.sm }]}
          >
            <Toast message={toast.message} variant={toast.variant} />
          </View>
        )}
      </View>

      {sheetVisible && game !== null && (
        <SheetSusun
          handOrder={handOrder}
          pendingGroups={pendingGroups}
          draw={draw}
          deadlineAt={view.turnDeadlineAt}
          serverTime={view.serverTime}
          receivedAt={receivedAt}
          streamConnected={streamConnected}
          busy={busy}
          hapticsEnabled={preferences.haptics}
          toastMessage={toast?.message ?? ''}
          toastVariant={toast?.variant ?? 'error'}
          sortLabel={sortLabel}
          onSort={handleSort}
          onMoveSelectedToCombo={handleMoveSelectedToCombo}
          onReturnGroup={handleReturnGroup}
          onDiscard={handleDiscard}
          onReorderCard={handleReorderCard}
          onInteraction={clearToast}
        />
      )}

      <GameSettingsSheet
        visible={settingsVisible}
        roomCode={view.roomCode}
        matchIndex={match?.matchIndex ?? null}
        targetScore={DEFAULT_RULES.targetScore}
        userName={session.user.displayName}
        userKind={session.user.kind}
        userId={session.user.id}
        haptics={preferences.haptics}
        localMode={localMode}
        exitBody={exitBody}
        onToggleHaptics={toggleHaptics}
        onClose={() => setSettingsVisible(false)}
        onExit={() => {
          setSettingsVisible(false);
          onExitToMenu();
        }}
      />

      <ConfirmDialog
        visible={quickExitVisible}
        title={id.game.exitTitle}
        body={exitBody ?? id.game.exitBody}
        confirmLabel={id.game.exitConfirm}
        onCancel={() => setQuickExitVisible(false)}
        onConfirm={() => {
          setQuickExitVisible(false);
          onExitToMenu();
        }}
      />

      {takeoverVisible && takeoverChallenge !== undefined && (
        <TakeoverOverlay
          challenge={takeoverChallenge}
          busy={takeoverBusy}
          errorMessage={takeoverError}
          onSubmit={(code) => {
            if (code.length === TAKEOVER_CODE_LENGTH) void handleTakeover(code);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.skyTop,
  },
  root: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xxs,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  topBar: {
    minHeight: sizes.topBar.height,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  topBanner: {
    flex: 1,
    minHeight: sizes.topBar.bannerHeight,
  },
  turnPill: {
    flex: 1,
    minHeight: sizes.topBar.pillHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  turnPillMine: {
    backgroundColor: colors.yellow,
  },
  turnDot: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  turnText: {
    flexShrink: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption + 1,
  },
  turnDivider: {
    width: strokes.thin,
    height: spacing.lg,
    backgroundColor: colors.ink,
    opacity: 0.4,
  },
  phaseText: {
    flexShrink: 0,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  deckButton: {
    width: sizes.topBar.deckWidth,
    height: sizes.topBar.height,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  deckIdle: {
    opacity: 0.72,
  },
  deckLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  deckCount: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
    marginTop: -spacing.xxs,
  },
  settingsButton: {
    width: sizes.topBar.settingsSize,
    height: sizes.topBar.settingsSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  pressed: {
    elevation: 0,
    transform: [{ translateY: spacing.xxs }],
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: sizes.seat.gap,
    minHeight: sizes.seat.height,
  },
  mat: {
    flex: 1,
    padding: spacing.xs,
    borderWidth: spacing.xs,
    borderColor: colors.orange,
    borderRadius: radii.mat,
    backgroundColor: colors.royal,
    elevation: elevation.mat,
  },
  surface: {
    flex: 1,
    padding: spacing.sm,
    gap: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.royalRim,
    borderRadius: radii.large,
    backgroundColor: colors.royalTop,
  },
  actionArea: {
    minHeight: sizes.actionArea.height,
    justifyContent: 'center',
  },
  layDownButton: {
    minHeight: touch.minimum,
  },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
