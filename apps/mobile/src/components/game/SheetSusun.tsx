import { formatCard, type CardId, type TurnDraw } from '@ceki/engine';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { id } from '../../i18n/id';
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
import { GameIcon } from '../GameIcon';
import { ComboTile } from './ComboTile';
import { ConnectionBanner } from './ConnectionBanner';
import { MarkerBadge } from './MarkerBadge';
import { PlayingCard } from './PlayingCard';
import { SheetHandCard } from './SheetHandCard';
import { TimerBadge } from './TimerBadge';
import { Toast, type ToastVariant } from './Toast';
import {
  lockSatisfied,
  markerForCard,
  pointInRect,
  selectedInOrder,
  sortIndexAtPoint,
  toggleSelection,
  type Rect,
} from '../../features/game/rules';

type ViewInstance = ComponentRef<typeof View>;

type DragState =
  | { kind: 'cards'; cards: CardId[] }
  | { kind: 'tile'; index: number }
  | { kind: 'sort'; card: CardId };

interface SheetSusunProps {
  handOrder: readonly CardId[];
  pendingGroups: readonly (readonly CardId[])[];
  draw: TurnDraw | undefined;
  deadlineAt: string | null;
  serverTime: string;
  receivedAt: number;
  streamConnected: boolean;
  busy: boolean;
  hapticsEnabled: boolean;
  toastMessage: string;
  toastVariant: ToastVariant;
  sortLabel: string;
  onSort: () => void;
  onMoveSelectedToCombo: (cards: CardId[]) => Promise<boolean>;
  onReturnGroup: (index: number) => Promise<boolean>;
  onDiscard: (card: CardId) => Promise<boolean>;
  onReorderCard: (card: CardId, toIndex: number) => void;
  onInteraction: () => void;
}

export function SheetSusun({
  handOrder,
  pendingGroups,
  draw,
  deadlineAt,
  serverTime,
  receivedAt,
  streamConnected,
  busy,
  hapticsEnabled,
  toastMessage,
  toastVariant,
  sortLabel,
  onSort,
  onMoveSelectedToCombo,
  onReturnGroup,
  onDiscard,
  onReorderCard,
  onInteraction,
}: SheetSusunProps) {
  const [selectedIds, setSelectedIds] = useState<CardId[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [dragOver, setDragOver] = useState<'combo' | 'hand' | null>(null);
  const [sortTarget, setSortTarget] = useState<number | null>(null);
  const [comboPanelWidth, setComboPanelWidth] = useState(330);
  const dragRef = useRef<DragState | null>(null);
  const dragOverRef = useRef<'combo' | 'hand' | null>(null);
  const sortTargetRef = useRef<number | null>(null);
  const suppressTapRef = useRef(false);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();
  const comboZoneRef = useRef<ViewInstance>(null);
  const handZoneRef = useRef<ViewInstance>(null);
  const gridRef = useRef<ViewInstance>(null);
  const comboRectRef = useRef<Rect | null>(null);
  const handRectRef = useRef<Rect | null>(null);
  const gridRectRef = useRef<Rect | null>(null);

  const dense = handOrder.length > 10;
  const cols = dense ? sizes.sheet.denseColumns : sizes.sheet.cozyColumns;
  const maxRows = dense ? sizes.sheet.denseRows : sizes.sheet.cozyRows;
  const gap = dense ? sizes.sheet.denseGap : sizes.sheet.cozyGap;
  const cardWidth = dense ? sizes.card.sheetDense.width : sizes.card.sheet.width;
  const cardHeight = dense ? sizes.card.sheetDense.height : sizes.card.sheet.height;
  const capacity = cols * maxRows;
  const rowsUsed = Math.max(1, Math.ceil(handOrder.length / cols));
  const totalRows = Math.max(maxRows, rowsUsed);
  const gridWidth = cols * cardWidth + (cols - 1) * gap;
  const gridHeight = totalRows * cardHeight + (totalRows - 1) * gap;
  const maxVisibleGridHeight = maxRows * cardHeight + (maxRows - 1) * gap;
  const tileWidth = Math.max(120, (comboPanelWidth - spacing.sm * 2 - sizes.sheet.tileGap) / 2);
  const selectedCards = selectedInOrder(handOrder, selectedIds);
  const selectedCard = selectedCards.length === 1 ? selectedCards[0] ?? null : null;
  const lockOk = lockSatisfied(pendingGroups, draw);
  const sortDisabled = selectedIds.length > 0 || busy;
  const geometryRef = useRef({ cols, cardWidth, cardHeight, gap });
  geometryRef.current = { cols, cardWidth, cardHeight, gap };

  useEffect(() => {
    setSelectedIds((previous) => {
      const handSet = new Set(handOrder);
      const next = previous.filter((card) => handSet.has(card));
      return next.length === previous.length ? previous : next;
    });
  }, [handOrder]);

  useEffect(() => () => {
    if (tapTimerRef.current !== null) clearTimeout(tapTimerRef.current);
  }, []);

  const haptic = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync().catch(() => undefined);
  }, [hapticsEnabled]);

  const measureRect = useCallback((node: ViewInstance | null, target: { current: Rect | null }) => {
    if (node === null) return;
    try {
      node.measureInWindow((x: number, y: number, width: number, height: number) => {
        if (Number.isFinite(x) && Number.isFinite(y) && width > 0 && height > 0) {
          target.current = { x, y, width, height };
        }
      });
    } catch {
      // Layout measurement is only needed for drag gestures.
    }
  }, []);

  const measureZones = useCallback(() => {
    measureRect(comboZoneRef.current, comboRectRef);
    measureRect(handZoneRef.current, handRectRef);
    measureRect(gridRef.current, gridRectRef);
  }, [measureRect]);

  const setDragOverBoth = useCallback((next: 'combo' | 'hand' | null) => {
    if (dragOverRef.current === next) return;
    dragOverRef.current = next;
    setDragOver(next);
  }, []);

  const setSortTargetBoth = useCallback((next: number | null) => {
    if (sortTargetRef.current === next) return;
    sortTargetRef.current = next;
    setSortTarget(next);
  }, []);

  const finishTapSuppression = useCallback(() => {
    if (tapTimerRef.current !== null) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      suppressTapRef.current = false;
      tapTimerRef.current = null;
    }, motion.press);
  }, []);

  const cancelDrag = useCallback(() => {
    dragRef.current = null;
    setDrag(null);
    setDragOverBoth(null);
    setSortTargetBoth(null);
    finishTapSuppression();
  }, [finishTapSuppression, setDragOverBoth, setSortTargetBoth]);

  const sortIndexAt = useCallback((x: number, y: number): number | null => {
    return sortIndexAtPoint(gridRectRef.current, x, y, geometryRef.current, handOrder.length);
  }, [handOrder.length]);

  const handleToggleCard = useCallback((card: CardId) => {
    if (suppressTapRef.current || busy) return;
    haptic();
    onInteraction();
    setSelectedIds((previous) => toggleSelection(previous, card));
  }, [busy, haptic, onInteraction]);

  const handleMoveSelected = useCallback(async (cards: CardId[]) => {
    haptic();
    onInteraction();
    const ok = await onMoveSelectedToCombo(cards);
    if (ok) setSelectedIds([]);
  }, [haptic, onInteraction, onMoveSelectedToCombo]);

  const handleCardAction = useCallback((card: CardId, actionName: string) => {
    if (busy) return;
    if (actionName === 'toggle') {
      handleToggleCard(card);
      return;
    }
    if (actionName === 'moveToCombo') {
      const cards = selectedInOrder(handOrder, selectedIds);
      if (cards.length > 0) void handleMoveSelected(cards);
      return;
    }
    if (actionName === 'moveLeft' || actionName === 'moveRight') {
      if (selectedIds.length > 0) return;
      const fromIndex = handOrder.indexOf(card);
      if (fromIndex === -1) return;
      const nextIndex = fromIndex + (actionName === 'moveLeft' ? -1 : 1);
      if (nextIndex < 0 || nextIndex >= handOrder.length) return;
      haptic();
      onInteraction();
      onReorderCard(card, nextIndex);
    }
  }, [busy, haptic, handOrder, handleMoveSelected, handleToggleCard, onInteraction, onReorderCard, selectedIds]);

  const cardGesture = useCallback((card: CardId, selected: boolean) => {
    return Gesture.Pan()
      .activateAfterLongPress(motion.holdDelay)
      .minDistance(1)
      .runOnJS(true)
      .onStart(() => {
        if (busy) return;
        const cards = selected ? selectedInOrder(handOrder, selectedIds) : [];
        const next: DragState | null = selected && cards.length > 0
          ? { kind: 'cards', cards }
          : selectedIds.length === 0 && handOrder.length > 1 ? { kind: 'sort', card } : null;
        if (next === null) return;
        dragRef.current = next;
        setDrag(next);
        suppressTapRef.current = true;
        measureZones();
      })
      .onUpdate((event) => {
        const current = dragRef.current;
        if (current === null) return;
        if (current.kind === 'cards') {
          setDragOverBoth(pointInRect(comboRectRef.current, event.absoluteX, event.absoluteY) ? 'combo' : null);
        } else if (current.kind === 'sort') {
          setSortTargetBoth(sortIndexAt(event.absoluteX, event.absoluteY));
        }
      })
      .onEnd((event, success) => {
        const current = dragRef.current;
        if (current === null) {
          finishTapSuppression();
          return;
        }
        if (success) {
          if (current.kind === 'cards' && pointInRect(comboRectRef.current, event.absoluteX, event.absoluteY)) {
            void handleMoveSelected(current.cards);
          } else if (current.kind === 'sort') {
            const target = sortIndexAt(event.absoluteX, event.absoluteY);
            const from = handOrder.indexOf(current.card);
            if (target !== null && target !== from) {
              haptic();
              onInteraction();
              onReorderCard(current.card, target);
            }
          }
        }
        cancelDrag();
      })
      .onFinalize(() => {
        if (dragRef.current !== null) cancelDrag();
      });
  }, [
    busy,
    cancelDrag,
    finishTapSuppression,
    haptic,
    handOrder,
    handleMoveSelected,
    measureZones,
    onInteraction,
    onReorderCard,
    selectedIds,
    setDragOverBoth,
    setSortTargetBoth,
    sortIndexAt,
  ]);

  const tileGesture = useCallback((index: number) => {
    return Gesture.Pan()
      .activateAfterLongPress(motion.holdDelay)
      .minDistance(1)
      .runOnJS(true)
      .onStart(() => {
        if (busy) return;
        dragRef.current = { kind: 'tile', index };
        setDrag(dragRef.current);
        suppressTapRef.current = true;
        measureZones();
      })
      .onUpdate((event) => {
        if (dragRef.current?.kind !== 'tile') return;
        setDragOverBoth(pointInRect(handRectRef.current, event.absoluteX, event.absoluteY) ? 'hand' : null);
      })
      .onEnd((event, success) => {
        const current = dragRef.current;
        if (current?.kind === 'tile' && success &&
          pointInRect(handRectRef.current, event.absoluteX, event.absoluteY)) {
          haptic();
          onInteraction();
          void onReturnGroup(current.index);
        }
        if (current !== null) cancelDrag();
      })
      .onFinalize(() => {
        if (dragRef.current?.kind === 'tile') cancelDrag();
      });
  }, [busy, cancelDrag, haptic, measureZones, onInteraction, onReturnGroup, setDragOverBoth]);

  const handleFinish = useCallback(async () => {
    if (busy || selectedCard === null) return;
    haptic();
    onInteraction();
    const ok = await onDiscard(selectedCard);
    if (ok) setSelectedIds([]);
  }, [busy, haptic, onDiscard, onInteraction, selectedCard]);

  const draggedCards = drag?.kind === 'cards' ? drag.cards : [];
  const sortIndicator = (() => {
    if (drag?.kind !== 'sort' || sortTarget === null) return null;
    const col = sortTarget % cols;
    const row = Math.floor(sortTarget / cols);
    return {
      left: col * (cardWidth + gap) - gap / 2,
      top: row * (cardHeight + gap),
      height: cardHeight,
    };
  })();

  return (
    <Modal visible transparent={false} animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={() => undefined} statusBarTranslucent>
      <GestureHandlerRootView style={styles.safeArea}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
        <View testID="sheet-susun" style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text accessibilityRole="header" style={styles.title}>{id.game.sheetTitle}</Text>
            <TimerBadge deadlineAt={deadlineAt} serverTime={serverTime} receivedAt={receivedAt} compact />
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.pill, styles.pillPhase]}>
              <GameIcon name="lock" size={9} color={colors.ink} />
              <Text style={styles.pillText}>{id.game.sheetPhasePill}</Text>
            </View>
            <View style={[styles.pill, styles.pillMust]}>
              <GameIcon name="lock" size={9} color={colors.mutedDisabled} />
              <Text style={[styles.pillText, styles.pillTextMuted]}>{id.game.sheetMustFinish}</Text>
            </View>
            <View style={styles.lockStatus}>
              {draw !== undefined && (lockOk ? (
                <View style={[styles.pill, styles.pillLock]}>
                  <GameIcon name="check" size={9} color={colors.ink} />
                  <Text style={styles.pillText}>{id.game.lockDone}</Text>
                </View>
              ) : (
                <Text style={styles.lockNote} numberOfLines={1}>{id.game.mustDrop}</Text>
              ))}
            </View>
          </View>
          <View style={styles.legendRow}>
            {draw !== undefined ? (
              <>
                <MarkerBadge marker="jago" />
                <MarkerBadge marker="target" />
                <MarkerBadge marker="ikut" />
              </>
            ) : (
              <Text style={styles.legendHint} numberOfLines={1}>{id.game.comboDragHint}</Text>
            )}
          </View>
          {!streamConnected && <ConnectionBanner style={styles.banner} />}

          <View
            ref={comboZoneRef}
            onLayout={(event) => {
              const width = event.nativeEvent.layout.width;
              if (width > 0) setComboPanelWidth(width);
              measureRect(comboZoneRef.current, comboRectRef);
            }}
            style={[
              styles.comboPanel,
              dragOver === 'combo' && styles.comboPanelDrop,
            ]}
          >
            <View style={styles.comboHeader}>
              <Text style={styles.comboTitle} numberOfLines={1}>
                {id.game.comboTitle(pendingGroups.length)}
              </Text>
              {(dragOver === 'combo' || pendingGroups.length > 2) && (
                <Text style={styles.comboCaption} numberOfLines={1}>
                  {dragOver === 'combo'
                    ? id.game.dropToCombo
                    : id.game.comboScroll(pendingGroups.length)}
                </Text>
              )}
            </View>
            <ScrollView style={styles.comboScroll} contentContainerStyle={styles.comboContent} nestedScrollEnabled>
              {pendingGroups.length === 0 ? (
                <View style={styles.placeholders}>
                  {[0, 1].map((slot) => (
                    <View key={slot} style={[styles.comboPlaceholder, { width: tileWidth }]}>
                      {slot === 0 && <Text style={styles.placeholderText}>{id.game.comboEmpty}</Text>}
                    </View>
                  ))}
                </View>
              ) : pendingGroups.map((group, index) => (
                <GestureDetector key={`${index}-${group.join('-')}`} gesture={tileGesture(index)}>
                  <View collapsable={false} style={{ width: tileWidth }}>
                    <ComboTile group={group} index={index} draw={draw} width={tileWidth} onReturn={(groupIndex) => {
                      haptic();
                      onInteraction();
                      void onReturnGroup(groupIndex);
                    }} />
                  </View>
                </GestureDetector>
              ))}
              {drag?.kind === 'cards' && dragOver === 'combo' && (
                <View style={styles.dropGhost} pointerEvents="none">
                  <View style={styles.ghostCards}>
                    {draggedCards.slice(0, 3).map((card) => (
                      <PlayingCard key={card} card={card} size="table" />
                    ))}
                  </View>
                  <Text style={styles.ghostPill}>{id.game.comboCardCount(draggedCards.length)}</Text>
                </View>
              )}
            </ScrollView>
          </View>

          <View
            ref={handZoneRef}
            onLayout={() => measureRect(handZoneRef.current, handRectRef)}
            style={[styles.handSection, dragOver === 'hand' && styles.handSectionDrop]}
          >
            <View style={styles.handHeader}>
              <Text style={styles.handTitle}>{id.game.handHeader(handOrder.length)}</Text>
              {selectedIds.length > 0 && (
                <View style={styles.selectionPill}>
                  <GameIcon name="check" size={10} color={colors.ink} />
                  <Text style={styles.selectionText}>{id.game.selectedCount(selectedIds.length)}</Text>
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={sortLabel}
                accessibilityState={{ disabled: sortDisabled }}
                disabled={sortDisabled}
                onPress={() => {
                  if (sortDisabled) return;
                  haptic();
                  onInteraction();
                  onSort();
                }}
                style={({ pressed }) => [
                  styles.sortButton,
                  sortDisabled && styles.sortDisabled,
                  pressed && !sortDisabled && styles.pressed,
                ]}
              >
                <GameIcon name="sort" size={12} color={sortDisabled ? colors.mutedDisabled : colors.ink} />
                <Text numberOfLines={1} style={[styles.sortText, sortDisabled && styles.sortTextDisabled]}>
                  {sortLabel}
                </Text>
              </Pressable>
            </View>
            {dragOver === 'hand' && (
              <Text pointerEvents="none" style={styles.handDropLabel}>{id.game.dropToHand}</Text>
            )}
            <ScrollView style={[styles.handScroll, { maxHeight: maxVisibleGridHeight }]} contentContainerStyle={styles.gridCenter} nestedScrollEnabled>
              <View
                ref={gridRef}
                onLayout={() => measureRect(gridRef.current, gridRectRef)}
                style={{ width: gridWidth, height: gridHeight }}
              >
                {Array.from({ length: capacity }, (_, slot) => {
                  const col = slot % cols;
                  const row = Math.floor(slot / cols);
                  return (
                    <View
                      key={`slot-${slot}`}
                      pointerEvents="none"
                      style={[
                        styles.handSlot,
                        dense ? styles.handSlotDense : styles.handSlotCozy,
                        {
                          left: col * (cardWidth + gap),
                          top: row * (cardHeight + gap),
                          width: cardWidth,
                          height: cardHeight,
                        },
                      ]}
                    />
                  );
                })}
                {sortIndicator !== null && (
                  <View
                    pointerEvents="none"
                    style={[styles.dropIndicator, { left: sortIndicator.left, top: sortIndicator.top, height: sortIndicator.height }]}
                  />
                )}
                {handOrder.map((card, index) => {
                  const col = index % cols;
                  const row = Math.floor(index / cols);
                  const selected = selectedIds.includes(card);
                  return (
                    <View
                      key={card}
                      style={[
                        styles.handCardSlot,
                        {
                          left: col * (cardWidth + gap),
                          top: row * (cardHeight + gap),
                          width: cardWidth,
                          height: cardHeight,
                          zIndex: 10,
                        },
                      ]}
                    >
                      <GestureDetector gesture={cardGesture(card, selected)}>
                        <View collapsable={false} style={{ width: cardWidth, height: cardHeight }}>
                          <SheetHandCard
                            card={card}
                            dense={dense}
                            selected={selected}
                            marker={markerForCard(draw, card)}
                            index={index}
                            total={handOrder.length}
                            allowSort={selectedIds.length === 0}
                            onPress={handleToggleCard}
                            onAction={handleCardAction}
                          />
                        </View>
                      </GestureDetector>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={id.game.finishA11y(selectedCard === null ? null : formatCard(selectedCard))}
            accessibilityState={{ disabled: selectedCard === null || busy }}
            disabled={selectedCard === null || busy}
            onPress={() => void handleFinish()}
            style={({ pressed }) => [
              styles.finishButton,
              selectedCard === null && styles.finishDisabled,
              pressed && selectedCard !== null && !busy && styles.pressed,
            ]}
          >
            <GameIcon
              name={selectedCard === null ? 'lock' : 'check'}
              size={16}
              color={selectedCard === null ? colors.mutedDisabled : colors.ink}
            />
            <Text style={[styles.finishText, selectedCard === null && styles.finishTextDisabled]} numberOfLines={1}>
              {selectedCard === null
                ? id.game.finishDisabled
                : id.game.finishAction(formatCard(selectedCard))}
            </Text>
          </Pressable>
          <Text style={styles.footnote}>{id.game.sheetFootnote}</Text>
          {toastMessage !== '' && (
            <View style={styles.toastWrap} pointerEvents="none">
              <Toast message={toastMessage} variant={toastVariant} />
            </View>
          )}
        </View>
      </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.skyTop,
  },
  sheet: {
    flex: 1,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderTopWidth: strokes.panel,
    borderLeftWidth: strokes.panel,
    borderRightWidth: strokes.panel,
    borderColor: colors.ink,
    backgroundColor: colors.sheetTop,
    elevation: elevation.sheet,
    gap: spacing.xs,
  },
  handle: {
    alignSelf: 'center',
    width: spacing.screen,
    height: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.line,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  pillPhase: {
    backgroundColor: colors.yellow,
  },
  pillMust: {
    borderStyle: 'dashed',
    borderColor: colors.mutedDisabled,
    backgroundColor: colors.disabledBg,
  },
  pillLock: {
    backgroundColor: colors.markerLockBg,
  },
  pillText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  pillTextMuted: {
    color: colors.mutedDisabled,
  },
  lockStatus: {
    flex: 1,
    alignItems: 'flex-end',
  },
  lockNote: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.sheet.markerCozyHeight,
  },
  legendHint: {
    flex: 1,
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
  banner: {
    marginVertical: spacing.xxs,
  },
  comboPanel: {
    flex: 1,
    minHeight: sizes.sheet.comboAreaMinHeight,
    padding: spacing.sm,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.combo,
    backgroundColor: colors.comboMid,
    elevation: elevation.control,
    gap: spacing.xs,
  },
  comboPanelDrop: {
    borderStyle: 'dashed',
    borderColor: colors.yellow,
    backgroundColor: colors.comboTop,
  },
  comboHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  comboTitle: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.comboLabel,
  },
  comboCaption: {
    flex: 1,
    color: colors.white,
    fontFamily: fontFamily.body,
    fontSize: textSize.comboCaption,
    fontWeight: '800',
    textAlign: 'right',
  },
  comboScroll: {
    flex: 1,
  },
  comboContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: sizes.sheet.tileGap,
    alignContent: 'flex-start',
  },
  placeholders: {
    flexDirection: 'row',
    gap: sizes.sheet.tileGap,
  },
  comboPlaceholder: {
    height: sizes.sheet.tileMinHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.thin,
    borderStyle: 'dashed',
    borderColor: colors.comboPlaceholderStroke,
    borderRadius: radii.tile,
    backgroundColor: colors.comboPlaceholderFill,
  },
  placeholderText: {
    color: colors.white,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '800',
  },
  dropGhost: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radii.tile,
    backgroundColor: colors.dropHighlight,
  },
  ghostCards: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  ghostPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  handSection: {
    borderWidth: strokes.control,
    borderColor: 'transparent',
    borderRadius: radii.combo,
    gap: spacing.xs,
  },
  handSectionDrop: {
    borderColor: colors.yellow,
    borderStyle: 'dashed',
    backgroundColor: colors.dropHighlight,
  },
  handDropLabel: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.sm,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
    zIndex: 40,
  },
  handHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  handTitle: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  selectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.lime,
  },
  selectionText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  sortButton: {
    minWidth: touch.minimum,
    height: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.creamDeep,
  },
  sortDisabled: {
    borderStyle: 'dashed',
    borderColor: colors.mutedDisabled,
    backgroundColor: colors.disabledBg,
  },
  sortText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  sortTextDisabled: {
    color: colors.mutedDisabled,
  },
  handScroll: {
    flexGrow: 0,
  },
  gridCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  handSlot: {
    position: 'absolute',
    borderWidth: strokes.thin,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.creamDeep,
  },
  handSlotCozy: {
    borderRadius: radii.cardSheet,
  },
  handSlotDense: {
    borderRadius: radii.cardSheetDense,
  },
  handCardSlot: {
    position: 'absolute',
  },
  dropIndicator: {
    position: 'absolute',
    width: strokes.panel,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    zIndex: 60,
  },
  finishButton: {
    minHeight: touch.minimum + spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.cta,
    backgroundColor: colors.yellow,
    elevation: elevation.button,
  },
  finishDisabled: {
    borderWidth: strokes.control,
    borderStyle: 'dashed',
    borderColor: colors.mutedDisabled,
    backgroundColor: colors.sheetDisabledTop,
    elevation: 0,
  },
  finishText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  finishTextDisabled: {
    color: colors.mutedDisabled,
  },
  pressed: {
    elevation: 0,
    transform: [{ translateY: spacing.xxs }],
  },
  footnote: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '600',
    textAlign: 'center',
  },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.screen + spacing.xl,
  },
});
