import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { id } from '../../i18n/id';
import { colors, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import { GameIcon, type IconName } from '../GameIcon';
import type { CardMarker } from '../../features/game/rules';

interface MarkerBadgeProps {
  marker: CardMarker;
  dense?: boolean;
  badge?: boolean;
  style?: StyleProp<ViewStyle>;
}

const CONFIG: Record<CardMarker, { label: string; icon: IconName; background: string; color: string; border: string; a11y: string }> = {
  jago: {
    label: id.game.markerJago,
    icon: 'star',
    background: colors.markerJagoBg,
    color: colors.ink,
    border: colors.ink,
    a11y: id.game.markerJagoA11y,
  },
  target: {
    label: id.game.markerTarget,
    icon: 'flag',
    background: colors.markerTargetBg,
    color: colors.markerTargetInk,
    border: colors.markerTargetInk,
    a11y: id.game.markerTargetA11y,
  },
  ikut: {
    label: id.game.markerIkut,
    icon: 'arrowDown',
    background: colors.markerIkutBg,
    color: colors.ink,
    border: colors.ink,
    a11y: id.game.markerIkutA11y,
  },
};

export function MarkerBadge({ marker, dense = false, badge = false, style }: MarkerBadgeProps) {
  const config = CONFIG[marker];
  if (badge) {
    const size = dense ? sizes.sheet.markerDenseHeight + 2 : sizes.sheet.markerCozyHeight + 2;
    return (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.badge,
          { width: size, height: size, backgroundColor: config.background, borderColor: config.border },
          style,
        ]}
      >
        <GameIcon name={config.icon} size={size * 0.58} color={config.color} />
      </View>
    );
  }
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.strip,
        dense ? styles.stripDense : styles.stripCozy,
        { backgroundColor: config.background, borderColor: config.border },
        style,
      ]}
    >
      <GameIcon name={config.icon} size={dense ? 7 : 9} color={config.color} />
      <Text style={[styles.label, { color: config.color, fontSize: dense ? textSize.marker - 1 : textSize.marker }]} numberOfLines={1}>
        {config.label}
      </Text>
    </View>
  );
}

export function markerAccessibilityLabel(marker: CardMarker): string {
  return CONFIG[marker].a11y;
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    gap: spacing.xxs,
  },
  stripCozy: {
    width: sizes.sheet.markerCozyWidth,
    height: sizes.sheet.markerCozyHeight,
  },
  stripDense: {
    width: sizes.sheet.markerDenseWidth,
    height: sizes.sheet.markerDenseHeight,
  },
  label: {
    fontFamily: fontFamily.body,
    fontWeight: '900',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
  },
});
