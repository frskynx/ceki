import { getCardDetails, type CardId, type CardSuit } from '@ceki/engine';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';

const SUIT_SYMBOL: Record<CardSuit, string> = {
  s: '♠',
  h: '♥',
  d: '♦',
  c: '♣',
};

export type CardSize = 'hand' | 'rail' | 'table' | 'sheet' | 'sheetDense';

interface PlayingCardProps {
  card: CardId;
  size: CardSize;
  dimmed?: boolean;
  style?: StyleProp<ViewStyle>;
}

const DIMENSIONS: Record<CardSize, { width: number; height: number }> = {
  hand: sizes.card.hand,
  rail: sizes.card.rail,
  table: sizes.card.table,
  sheet: sizes.card.sheet,
  sheetDense: sizes.card.sheetDense,
};

export function PlayingCard({ card, size, dimmed = false, style }: PlayingCardProps) {
  const details = getCardDetails(card);
  const rank = details?.rank ?? card;
  const suit = details?.suit ?? 's';
  const suitSymbol = SUIT_SYMBOL[suit];
  const suitColor = suit === 'h' || suit === 'd' ? colors.suitRed : colors.ink;
  const dimensions = DIMENSIONS[size];
  const isTen = rank === '10';
  const rankSize = size === 'hand' ? (isTen ? textSize.cardHandRankTen : textSize.cardHandRank)
    : size === 'rail' ? (isTen ? textSize.cardRailRankTen : textSize.cardRailRank)
      : size === 'table' ? (isTen ? textSize.cardTableRankTen : textSize.cardTableRank)
        : size === 'sheet' ? (isTen ? textSize.cardSheetRankTen : textSize.cardSheetRank)
          : (isTen ? textSize.cardSheetDenseRankTen : textSize.cardSheetDenseRank);
  const suitSize = size === 'hand' ? textSize.cardHandSuit
    : size === 'rail' ? textSize.cardRailSuit
      : size === 'table' ? textSize.cardTableSuit
        : size === 'sheet' ? textSize.cardSheetSuit
          : textSize.cardSheetDenseSuit;
  const emblemSize = size === 'hand' ? textSize.cardHandEmblem
    : size === 'rail' ? textSize.cardRailEmblem
      : size === 'table' ? textSize.cardTableEmblem
        : size === 'sheet' ? textSize.cardSheetEmblem
          : textSize.cardSheetDenseEmblem;
  const compact = size === 'table' || size === 'sheetDense';

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.card,
        { width: dimensions.width, height: dimensions.height },
        compact ? styles.cardCompact : styles.cardLarge,
        dimmed && styles.dimmed,
        style,
      ]}
    >
      <View style={[styles.index, compact ? styles.indexCompact : styles.indexLarge]}>
        <Text style={[styles.rank, { color: suitColor, fontSize: rankSize }]} allowFontScaling={false}>{rank}</Text>
        <Text style={[styles.suit, { color: suitColor, fontSize: suitSize }]} allowFontScaling={false}>{suitSymbol}</Text>
      </View>
      <Text style={[styles.emblem, { color: suitColor, fontSize: emblemSize }]} allowFontScaling={false}>{suitSymbol}</Text>
    </View>
  );
}

interface CardBackProps {
  width?: number;
  height?: number;
}

export function CardBack({ width = sizes.card.back.width, height = sizes.card.back.height }: CardBackProps) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.back, { width, height }]}>
      <View style={styles.backFrame}>
        <GameIcon name="star" size={Math.min(width, height) * 0.46} color={colors.cardBackStar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardFaceTop,
    borderColor: colors.ink,
    elevation: elevation.card,
  },
  cardLarge: {
    borderWidth: strokes.control,
    borderRadius: radii.sheetCard,
  },
  cardCompact: {
    borderWidth: strokes.control,
    borderRadius: radii.tableCard,
  },
  dimmed: {
    opacity: 0.72,
  },
  index: {
    position: 'absolute',
    alignItems: 'center',
  },
  indexLarge: {
    top: spacing.xs,
    left: spacing.xs + spacing.xxs,
  },
  indexCompact: {
    top: spacing.xxs,
    left: spacing.xxs + 1,
  },
  rank: {
    fontFamily: fontFamily.display,
    lineHeight: undefined,
  },
  suit: {
    fontFamily: fontFamily.display,
    marginTop: -spacing.xxs,
  },
  emblem: {
    fontFamily: fontFamily.display,
    textAlign: 'center',
  },
  back: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sheetCard,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    backgroundColor: colors.cardBackTop,
    elevation: elevation.card,
  },
  backFrame: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.xs,
    borderRadius: radii.sheetCard - spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.cardBackFrame,
    backgroundColor: colors.cardBackMid,
  },
});
