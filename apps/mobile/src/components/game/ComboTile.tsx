import { formatCard, type CardId } from '@ceki/engine';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import { comboSummary, markerForCard } from '../../features/game/rules';
import type { TurnDraw } from '@ceki/engine';
import { GameIcon } from '../GameIcon';
import { MarkerBadge } from './MarkerBadge';
import { PlayingCard } from './PlayingCard';

interface ComboTileProps {
  group: readonly CardId[];
  index: number;
  draw: TurnDraw | undefined;
  width: number;
  onReturn: (index: number) => void;
}

export function ComboTile({ group, index, draw, width, onReturn }: ComboTileProps) {
  const summary = comboSummary(group);
  const rows: CardId[][] = [];
  for (let start = 0; start < group.length; start += sizes.sheet.cardPitchInTile) {
    rows.push([...group.slice(start, start + sizes.sheet.cardPitchInTile)]);
  }
  const cardNames = group.map(formatCard).join(' ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${summary.label}. ${cardNames}. ${id.game.comboReturnA11y}`}
      accessibilityActions={[{ name: 'returnToHand', label: id.game.comboReturnA11y }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'returnToHand') onReturn(index);
      }}
      onPress={() => undefined}
      style={[styles.tile, { width }]}
    >
      <View style={styles.tileHeader}>
        <Text style={styles.tileLabel} numberOfLines={1}>{summary.label}</Text>
        <GameIcon name="sort" size={12} color={colors.inkSoft} />
      </View>
      <View style={styles.rows}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.cardRow}>
            {row.map((card, cardIndex) => {
              const marker = markerForCard(draw, card);
              return (
                <View key={card} style={[styles.cardSlot, cardIndex > 0 && styles.cardOverlap]}>
                  <PlayingCard card={card} size="table" />
                  {marker !== null && <MarkerBadge marker={marker} badge style={styles.markerBadge} />}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    padding: spacing.xs,
    gap: spacing.xxs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.tile,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  tileLabel: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.comboLabel,
  },
  rows: {
    gap: spacing.xxs,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardSlot: {
    position: 'relative',
  },
  cardOverlap: {
    marginLeft: -spacing.xs,
  },
  markerBadge: {
    position: 'absolute',
    top: -spacing.xxs,
    right: -spacing.xxs,
  },
});
