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
  jagoMode: boolean;
  canLayDown: boolean;
  onCardPress: (card: CardId) => void;
  onMoveCard: (card: CardId, offset: number) => void;
  onLayDown: () => void;
}

const DESIGN_WIDTH = 370;

export function HandTray({
  name,
  cards,
  selectedIds,
  score,
  enabled,
  canSelect,
  jagoMode,
  canLayDown,
  onCardPress,
  onMoveCard,
  onLayDown,
}: HandTrayProps) {
  const [areaWidth, setAreaWidth] = useState(DESIGN_WIDTH - spacing.xl);
  const [dragTarget, setDragTarget] = useState<number | null>(null);
  const suppressTapRef = useRef(false);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedSet = new Set(selectedIds);
  const cardWidth = sizes.card.hand.width;
  const cardHeight = sizes.card.hand.height;
  const totalWidth = cards.length <= 1
    ? cardWidth
    : cardWidth + Math.min(68, (Math.max(cardWidth, areaWidth - spacing.sm) - cardWidth) / (cards.length - 1)) * (cards.length - 1);
  const step = cards.length <= 1 ? 0 : (totalWidth - cardWidth) / (cards.length - 1);
  const start = Math.max(0, (areaWidth - totalWidth) / 2);
  const selectedCount = selectedIds.length;

  useEffect(() => () => {
    if (tapTimerRef.current !== null) clearTimeout(tapTimerRef.current);
  }, []);

  const suppressTap = () => {
    suppressTapRef.current = true;
    if (tapTimerRef.current !== null) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      suppressTapRef.current = false;
      tapTimerRef.current = null;
    }, motion.press);
  };

  const handlePress = (card: CardId) => {
    if (suppressTapRef.current) return;
    onCardPress(card);
  };

  const cardGesture = (card: CardId, index: number) => Gesture.Pan()
    .activateAfterLongPress(motion.holdDelay)
    .minDistance(1)
    .runOnJS(true)
    .onStart(() => {
      if (!enabled || cards.length <= 1) return;
      suppressTapRef.current = true;
      setDragTarget(index);
    })
    .onUpdate((event) => {
      if (!enabled || cards.length <= 1) return;
      setDragTarget(dragSortTargetIndex(index, event.translationX, step, cards.length));
    })
    .onEnd((event, success) => {
      if (!enabled || cards.length <= 1) return;
      const target = success ? dragSortTargetIndex(index, event.translationX, step, cards.length) : index;
      if (target !== index) onMoveCard(card, target - index);
      setDragTarget(null);
      suppressTap();
    })
    .onFinalize(() => setDragTarget(null));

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
          const actions: { name: string; label: string }[] = [{ name: 'toggle', label: selected ? id.game.unselectCard : id.game.selectCard }];
          if (cards.length > 1) {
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
                    zIndex: selected ? cards.length + index : index,
                    transform: [{ translateY: selected ? -sizes.hand.lift : 0 }],
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={id.game.handCardA11y(formatCard(card))}
                  accessibilityState={{ selected, disabled: !canSelect }}
                  accessibilityActions={actions}
                  onAccessibilityAction={(event) => {
                    const action = event.nativeEvent.actionName;
                    if (action === 'toggle') handlePress(card);
                    else if (action === 'moveLeft') onMoveCard(card, -1);
                    else if (action === 'moveRight') onMoveCard(card, 1);
                    else if (action === 'layDown') onLayDown();
                  }}
                  disabled={!enabled || !canSelect}
                  onPress={() => handlePress(card)}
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
        {dragTarget !== null && cards.length > 1 && (
          <View
            pointerEvents="none"
            style={[
              styles.dropIndicator,
              {
                left: dragTarget === cards.length - 1
                  ? start + dragTarget * step + cardWidth + spacing.xxs
                  : start + dragTarget * step - spacing.xxs,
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
});
