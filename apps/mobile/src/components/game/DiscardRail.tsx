import { formatCard, type CardId } from '@ceki/engine';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, spacing, strokes, textSize, sizes } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';
import { PlayingCard } from './PlayingCard';

interface DiscardRailProps {
  discard: readonly CardId[];
  selectedTarget: CardId | null;
  canSelect: boolean;
  onCardPress: (card: CardId) => void;
}

const DESIGN_WIDTH = 358;

export function DiscardRail({ discard, selectedTarget, canSelect, onCardPress }: DiscardRailProps) {
  const [layout, setLayout] = useState({ width: DESIGN_WIDTH, height: 368 });
  const railRows = sizes.rail.rows;
  const columns = sizes.rail.columns;
  const scale = Math.min(1, layout.width / DESIGN_WIDTH);
  const pitchX = sizes.rail.pitchX * scale;
  const insetX = sizes.rail.insetX * scale;
  const pitchY = Math.min(sizes.rail.pitchY, Math.max(spacing.section * 2, layout.height / railRows));
  const rows = Math.max(railRows, Math.ceil(discard.length / columns));
  const contentHeight = rows * pitchY;
  const placeholderSlots = Array.from({ length: sizes.rail.maxVisibleSlots }, (_, index) => index);
  const topIndex = discard.length - 1;

  return (
    <View testID="discard-rail" style={styles.rail} onLayout={(event) => {
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) setLayout({ width, height });
    }}>
      <View style={styles.header}>
        <Text style={styles.headerPill} numberOfLines={1}>
          {id.game.discarding} · {discard.length}
        </Text>
        <View style={styles.legend}>
          <Text style={styles.legendText} numberOfLines={1}>{id.game.discardLegend}</Text>
          <Text style={styles.legendText} numberOfLines={1}>{id.game.discardTopLegend}</Text>
        </View>
        {selectedTarget !== null && (
          <View style={styles.targetChip}>
            <GameIcon name="check" size={10} color={colors.ink} />
            <Text style={styles.targetChipText} numberOfLines={1}>
              {id.game.targetChip(formatCard(selectedTarget))}
            </Text>
          </View>
        )}
      </View>
      <ScrollView
        style={styles.viewport}
        contentContainerStyle={{ height: contentHeight, width: layout.width }}
        showsVerticalScrollIndicator={discard.length > sizes.rail.maxVisibleSlots}
        nestedScrollEnabled
      >
        {placeholderSlots.map((index) => {
          const row = Math.floor(index / columns);
          const column = index % columns;
          return (
            <View
              key={`slot-${index}`}
              pointerEvents="none"
              style={[
                styles.slot,
                {
                  left: insetX + column * pitchX,
                  top: row * pitchY,
                  width: sizes.rail.slotWidth * scale,
                  height: sizes.rail.slotHeight * scale,
                },
              ]}
            />
          );
        })}
        {discard.map((card, index) => {
          const row = Math.floor(index / columns);
          const column = index % columns;
          const selected = selectedTarget === card;
          const isTop = index === topIndex;
          return (
            <Pressable
              key={card}
              accessibilityRole="button"
              accessibilityLabel={`${id.game.discardCardA11y(formatCard(card))}${selected ? `, ${id.game.cardTarget}` : ''}`}
              accessibilityState={{ selected, disabled: !canSelect }}
              accessibilityActions={canSelect ? [
                { name: 'selectTarget', label: id.game.selectTarget },
                { name: 'takeTarget', label: id.game.takeTarget },
              ] : undefined}
              onAccessibilityAction={(event) => {
                if (!canSelect) return;
                if (event.nativeEvent.actionName === 'selectTarget' || event.nativeEvent.actionName === 'takeTarget') {
                  onCardPress(card);
                }
              }}
              disabled={!canSelect}
              onPress={() => onCardPress(card)}
              style={[
                styles.cardWrap,
                {
                  left: insetX + column * pitchX,
                  top: row * pitchY,
                  zIndex: index + 1,
                  width: sizes.rail.cardWidth,
                  height: sizes.rail.cardHeight,
                },
                selected && styles.cardSelected,
              ]}
            >
              <PlayingCard card={card} size="rail" />
              {isTop && (
                <View style={styles.crown} pointerEvents="none">
                  <GameIcon name="crown" size={11} color={colors.ink} />
                </View>
              )}
              {selected && (
                <View style={styles.checkBadge} pointerEvents="none">
                  <GameIcon name="check" size={11} color={colors.ink} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    flex: 1,
  },
  header: {
    height: sizes.rail.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerPill: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.micro,
  },
  legend: {
    flex: 1,
    alignItems: 'center',
  },
  legendText: {
    color: colors.white,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 2,
    fontWeight: '800',
    textAlign: 'center',
  },
  targetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.lime,
  },
  targetChipText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  viewport: {
    flex: 1,
  },
  slot: {
    position: 'absolute',
    borderWidth: strokes.thin,
    borderStyle: 'dashed',
    borderColor: colors.comboPlaceholderStroke,
    borderRadius: radii.xs,
    backgroundColor: colors.comboPlaceholderFill,
  },
  cardWrap: {
    position: 'absolute',
    borderRadius: radii.sheetCard,
  },
  cardSelected: {
    borderWidth: strokes.panel,
    borderColor: colors.yellow,
  },
  crown: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.xs,
    width: spacing.lg,
    height: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.yellow,
    elevation: elevation.card,
  },
  checkBadge: {
    position: 'absolute',
    left: spacing.xxs,
    bottom: spacing.xxs,
    width: spacing.lg + spacing.xxs,
    height: spacing.lg + spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.lime,
  },
});
