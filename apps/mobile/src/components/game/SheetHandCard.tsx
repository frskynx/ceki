import { formatCard, type CardId } from '@ceki/engine';
import { Pressable, StyleSheet, View } from 'react-native';

import { id } from '../../i18n/id';
import { colors, radii, sizes, spacing, strokes, textSize, fontFamily } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';
import { MarkerBadge, markerAccessibilityLabel } from './MarkerBadge';
import { PlayingCard } from './PlayingCard';
import type { CardMarker } from '../../features/game/rules';

interface SheetHandCardProps {
  card: CardId;
  dense: boolean;
  selected: boolean;
  marker: CardMarker | null;
  index: number;
  total: number;
  allowSort: boolean;
  onPress: (card: CardId) => void;
  onAction: (card: CardId, actionName: string) => void;
}

export function SheetHandCard({
  card,
  dense,
  selected,
  marker,
  index,
  total,
  allowSort,
  onPress,
  onAction,
}: SheetHandCardProps) {
  const formatted = formatCard(card);
  const actions: { name: string; label: string }[] = [{ name: 'toggle', label: selected ? id.game.unselectCard : id.game.selectCard }];
  if (selected) actions.push({ name: 'moveToCombo', label: id.game.comboMoveA11y });
  if (allowSort && index > 0) actions.push({ name: 'moveLeft', label: id.game.moveLeft });
  if (allowSort && index < total - 1) actions.push({ name: 'moveRight', label: id.game.moveRight });
  const markerText = marker === null ? '' : `, ${markerAccessibilityLabel(marker)}`;
  const dimensions = dense ? sizes.card.sheetDense : sizes.card.sheet;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${id.game.handCardA11y(formatted)}${markerText}`}
      accessibilityState={{ selected }}
      accessibilityActions={actions}
      onAccessibilityAction={(event) => onAction(card, event.nativeEvent.actionName)}
      onPress={() => onPress(card)}
      style={[
        styles.wrap,
        { width: dimensions.width, height: dimensions.height },
        selected && styles.selected,
      ]}
    >
      <PlayingCard card={card} size={dense ? 'sheetDense' : 'sheet'} />
      {marker !== null && (
        <MarkerBadge marker={marker} dense={dense} style={styles.marker} />
      )}
      {selected && (
        <View style={styles.checkBadge} pointerEvents="none">
          <GameIcon name="check" size={dense ? 9 : 11} color={colors.ink} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.cardSheet,
  },
  selected: {
    borderWidth: strokes.panel,
    borderColor: colors.yellow,
    borderRadius: radii.cardSheet + spacing.xxs,
  },
  marker: {
    position: 'absolute',
    bottom: spacing.xxs,
    alignSelf: 'center',
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: sizes.hand.checkSize - spacing.xxs,
    height: sizes.hand.checkSize - spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.lime,
  },
  selectedA11y: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
  },
});
