import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { id } from '../../i18n/id';
import { colors, fontFamily, radii, spacing, strokes, textSize } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';

interface ConnectionBannerProps {
  style?: StyleProp<ViewStyle>;
}

export function ConnectionBanner({ style }: ConnectionBannerProps) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, style]}
    >
      <GameIcon name="plug" size={14} color={colors.dangerInk} />
      <Text numberOfLines={1} style={styles.text}>{id.game.reconnecting}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.dangerBg,
  },
  text: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
});
