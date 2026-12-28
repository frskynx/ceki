import { formatCard, type CardId } from '@ceki/engine';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, motion, radii, sizes, spacing, strokes, textSize, touch } from '../../theme/tokens';
import { dragSortTargetIndex } from '../../features/game/rules';
import { GameIcon } from '../GameIcon';
import { PlayingCard } from './PlayingCard';

interface HandTrayProps {
  name: string;
  cards: readonly CardId[];
  selectedIds: readonly CardId[];
  score: number;
  enabled: boolean;
  canSelect: boolean;
  selectMode: boolean;
  jagoMode: boolean;
  canLayDown: boolean;
  sortLabel: string;
  sortDisabled: boolean;
  onCardTap: (card: CardId) => void;
  onCardHold: (card: CardId) => void;
  onMoveCard: (card: CardId, offset: number) => void;
  onLayDown: () => void;
  onSort: () => void;
}

const DESIGN_WIDTH = 370;

interface HandDrag {
  card: CardId;
  index: number;
  target: number;
  translationX: number;
}

export function HandTray({
  name,
  cards,
  selectedIds,
  score,
  enabled,
  canSelect,
  selectMode,
  jagoMode,
  canLayDown,
  sortLabel,
  sortDisabled,
  onCardTap,
  onCardHold,
  onMoveCard,
  onLayDown,
  onSort,
}: HandTrayProps) {
  const [areaWidth, setAreaWidth] = useState(DESIGN_WIDTH - spacing.xl);
  const [drag, setDrag] = useState<HandDrag | null>(null);
  const dragActiveRef = useRef(false);
  const longPressRef = useRef(false);
  const suppressPressRef = useRef(false);
  const selectedSet = new Set(selectedIds);
  const cardWidth = sizes.card.hand.width;
  const cardHeight = sizes.card.hand.height;
  const totalWidth = cards.length <= 1
    ? cardWidth
    : cardWidth + Math.min(68, (Math.max(cardWidth, areaWidth - spacing.sm) - cardWidth) / (cards.length - 1)) * (cards.length - 1);
  const step = cards.length <= 1 ? 0 : (totalWidth - cardWidth) / (cards.length - 1);
  const start = Math.max(0, (areaWidth - totalWidth) / 2);
  const selectedCount = selectedIds.length;
  const selectModeRef = useRef(selectMode);
  selectModeRef.current = selectMode;
  const sortDisabledRef = useRef(sortDisabled);
  sortDisabledRef.current = sortDisabled;

  useEffect(() => () => {
    dragActiveRef.current = false;
  }, []);

  const handleCardPress = (card: CardId) => {
    if (suppressPressRef.current) {
      suppressPressRef.current = false;
      return;
    }
    if (!selectModeRef.current) return;
    onCardTap(card);
  };

  const handleCardHold = (card: CardId) => {
    if (!enabled || !canSelect) return;
    suppressPressRef.current = true;
    longPressRef.current = true;
    onCardHold(card);
  };

  const handleAccessibilityToggle = (card: CardId) => {
    if (!enabled || !canSelect) return;
    onCardHold(card);
  };

  const cardGesture = (card: CardId, index: number) => Gesture.Pan()
    .minDistance(4)
    .runOnJS(true)
    .onStart(() => {
      if (!enabled || longPressRef.current || selectModeRef.current || sortDisabledRef.current || cards.length <= 1) return;
      dragActiveRef.current = true;
      setDrag({ card, index, target: index, translationX: 0 });
    })
    .onUpdate((event) => {
      if (!dragActiveRef.current) return;
      setDrag((previous) => {
        if (previous === null || previous.card !== card) return previous;
        return {
          ...previous,
          translationX: event.translationX,
          target: dragSortTargetIndex(index, event.translationX, step, cards.length),
        };
      });
    })
    .onEnd((event, success) => {
      if (!dragActiveRef.current) return;
      dragActiveRef.current = false;
      const target = success ? dragSortTargetIndex(index, event.translationX, step, cards.length) : index;
      if (target !== index) onMoveCard(card, target - index);
      setDrag(null);
    })
    .onFinalize(() => {
      dragActiveRef.current = false;
      setDrag(null);
    });

  return (
    <View testID="hand-tray" style={styles.tray}>
      <View style={styles.header}>
        <View style={styles.ownerGroup}>
          <View style={styles.ownerAvatar}>
            <Text style={styles.ownerInitial}>{name.slice(0, 1).toLocaleUpperCase()}</Text>
          </View>
          <Text numberOfLines={1} style={styles.ownerName} accessibilityLabel={id.game.handTitle(name)}>
            {id.game.handTitle(name)}
          </Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statLabel}>{id.game.cardsLabel}</Text>
          <Text style={styles.statValue}>{cards.length}</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statLabel}>{id.game.scoreLabel}</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={sortLabel}
          accessibilityState={{ disabled: sortDisabled }}
          disabled={sortDisabled}
          onPress={onSort}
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
        {selectedCount > 0 && (
          <View style={styles.selectionPill}>
            <GameIcon name="check" size={11} color={colors.ink} />
            <Text style={styles.selectionPillText}>
              {jagoMode && selectedCount === 2 ? id.game.jagoPill : id.game.selectedCount(selectedCount)}
            </Text>
          </View>
        )}
      </View>
      <View
        style={styles.cardsArea}
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          if (width > 0) setAreaWidth(width);
        }}
      >
        {cards.length === 0 ? (
          <View style={styles.emptyHand}>
            <Text style={styles.emptyText}>{id.game.handEmpty}</Text>
          </View>
        ) : cards.map((card, index) => {
          const selected = selectedSet.has(card);
          const left = start + index * step;
          const dragging = drag?.card === card;
          const actions: { name: string; label: string }[] = [
            { name: 'toggle', label: selected ? id.game.unselectCard : id.game.selectCard },
          ];
          if (cards.length > 1 && !selectMode) {
            if (index > 0) actions.push({ name: 'moveLeft', label: id.game.moveLeft });
            if (index < cards.length - 1) actions.push({ name: 'moveRight', label: id.game.moveRight });
          }
          if (canLayDown && selected) actions.push({ name: 'layDown', label: id.game.turunkanA11y });
          return (
            <GestureDetector key={card} gesture={cardGesture(card, index)}>
              <View
                collapsable={false}
                style={[
                  styles.cardWrap,
                  {
                    left,
                    width: cardWidth,
                    height: cardHeight,
                    zIndex: dragging ? cards.length + index : index,
                    transform: [
                      { translateY: selected ? -sizes.hand.lift : 0 },
                      { translateX: dragging ? drag.translationX : 0 },
                    ],
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={id.game.handCardA11y(formatCard(card))}
                  accessibilityHint={selectMode ? undefined : id.game.selectModeHint}
                  accessibilityState={{ selected, disabled: !canSelect }}
                  accessibilityActions={actions}
                  delayLongPress={motion.holdDelay}
                  onAccessibilityAction={(event) => {
                    const action = event.nativeEvent.actionName;
                    if (action === 'toggle') handleAccessibilityToggle(card);
                    else if (action === 'moveLeft') onMoveCard(card, -1);
                    else if (action === 'moveRight') onMoveCard(card, 1);
                    else if (action === 'layDown') onLayDown();
                  }}
                  disabled={!enabled || !canSelect}
                  onLongPress={() => handleCardHold(card)}
                  onPress={() => handleCardPress(card)}
                  onPressIn={() => {
                    longPressRef.current = false;
                    suppressPressRef.current = false;
                  }}
                  style={styles.cardPressable}
                >
                  <PlayingCard card={card} size="hand" />
                  {selected && (
                    <View style={styles.selectedRing} pointerEvents="none" />
                  )}
                  {selected && (
                    <View style={styles.checkBadge} pointerEvents="none">
                      <GameIcon name="check" size={12} color={colors.ink} />
                    </View>
                  )}
                </Pressable>
              </View>
            </GestureDetector>
          );
        })}
        {drag !== null && cards.length > 1 && (
          <View
            pointerEvents="none"
            style={[
              styles.dropIndicator,
              {
                left: drag.target === cards.length - 1
                  ? start + drag.target * step + cardWidth + spacing.xxs
                  : start + drag.target * step - spacing.xxs,
              },
            ]}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tray: {
    height: sizes.hand.trayHeight,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.panel,
    backgroundColor: colors.cream,
    elevation: elevation.panel,
    overflow: 'hidden',
  },
  header: {
    height: sizes.hand.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  ownerGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minWidth: 0,
  },
  ownerAvatar: {
    width: spacing.xl,
    height: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.seatYellow,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  ownerInitial: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
  },
  ownerName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  statChip: {
    width: sizes.seat.statChipWidth,
    height: sizes.seat.statChipHeight,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.xs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  statLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  statValue: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.caption,
    marginTop: -spacing.xxs,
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
  selectionPillText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  cardsArea: {
    flex: 1,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.sm,
  },
  cardWrap: {
    position: 'absolute',
    bottom: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPressable: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: strokes.panel,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    zIndex: 100,
  },
  selectedRing: {
    position: 'absolute',
    left: -(sizes.hand.selectedRingWidth - sizes.card.hand.width) / 2,
    top: -(sizes.hand.selectedRingHeight - sizes.card.hand.height) / 2,
    width: sizes.hand.selectedRingWidth,
    height: sizes.hand.selectedRingHeight,
    borderRadius: radii.control,
    borderWidth: strokes.control,
    borderColor: colors.yellow,
  },
  checkBadge: {
    position: 'absolute',
    left: spacing.xs,
    bottom: spacing.sm,
    width: sizes.hand.checkSize,
    height: sizes.hand.checkSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.lime,
  },
  emptyHand: {
    flex: 1,
    minHeight: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.sm,
    borderRadius: radii.control,
    borderWidth: strokes.thin,
    borderStyle: 'dashed',
    borderColor: colors.inkSoft,
    backgroundColor: colors.comboPlaceholderFill,
  },
  emptyText: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  pressed: {
    elevation: 0,
    transform: [{ translateY: spacing.xxs }],
  },
});
