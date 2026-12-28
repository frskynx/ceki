import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontFamily, radii, spacing, strokes } from '../theme/tokens';

export type IconName =
  | 'check'
  | 'lock'
  | 'warning'
  | 'plug'
  | 'crown'
  | 'star'
  | 'flag'
  | 'arrowDown'
  | 'pointer'
  | 'chevron'
  | 'settings'
  | 'copy'
  | 'timer'
  | 'sort'
  | 'close';

interface GameIconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function GameIcon({ name, size = 16, color = colors.ink, style }: GameIconProps) {
  switch (name) {
    case 'check':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.checkMark, { width: size * 0.55, height: size * 0.3, borderColor: color }]} />
        </View>
      );
    case 'lock':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.lockShackle, { width: size * 0.5, height: size * 0.42, borderColor: color }]} />
          <View style={[styles.lockBody, { width: size * 0.78, height: size * 0.5, backgroundColor: color }]} />
        </View>
      );
    case 'warning':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.warningTriangle, { borderBottomColor: color, borderLeftWidth: size * 0.5, borderRightWidth: size * 0.5, borderBottomWidth: size * 0.86 }]} />
          <Text style={[styles.warningBang, { color: colors.ink, fontSize: Math.max(8, size * 0.5) }]}>!</Text>
        </View>
      );
    case 'plug':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.plugProng, { backgroundColor: color, height: size * 0.32 }]} />
          <View style={[styles.plugProng, { backgroundColor: color, height: size * 0.32 }]} />
          <View style={[styles.plugBody, { width: size * 0.56, height: size * 0.36, backgroundColor: color }]} />
          <View style={[styles.plugStem, { width: size * 0.16, height: size * 0.26, backgroundColor: color }]} />
        </View>
      );
    case 'crown':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.crownTip, { backgroundColor: color, width: size * 0.18, height: size * 0.4 }]} />
          <View style={[styles.crownTip, { backgroundColor: color, width: size * 0.18, height: size * 0.6 }]} />
          <View style={[styles.crownTip, { backgroundColor: color, width: size * 0.18, height: size * 0.4 }]} />
          <View style={[styles.crownBase, { backgroundColor: color, width: size * 0.72, height: size * 0.26 }]} />
        </View>
      );
    case 'star':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.starLine, { backgroundColor: color, width: size * 0.82, height: Math.max(2, size * 0.16) }]} />
          <View style={[styles.starLine, { backgroundColor: color, width: size * 0.82, height: Math.max(2, size * 0.16), transform: [{ rotate: '90deg' }] }]} />
          <View style={[styles.starLine, { backgroundColor: color, width: size * 0.62, height: Math.max(2, size * 0.14), transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.starLine, { backgroundColor: color, width: size * 0.62, height: Math.max(2, size * 0.14), transform: [{ rotate: '-45deg' }] }]} />
        </View>
      );
    case 'flag':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.flagPole, { backgroundColor: color, height: size * 0.82 }]} />
          <View style={[styles.flagCloth, { backgroundColor: color, width: size * 0.52, height: size * 0.42 }]} />
        </View>
      );
    case 'arrowDown':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.chevron, { width: size * 0.46, height: size * 0.46, borderColor: color, transform: [{ rotate: '45deg' }], marginTop: -size * 0.12 }]} />
        </View>
      );
    case 'pointer':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.pointerTriangle, { borderBottomColor: color, borderLeftWidth: size * 0.5, borderRightWidth: size * 0.5, borderBottomWidth: size * 0.6 }]} />
        </View>
      );
    case 'chevron':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.chevron, { width: size * 0.42, height: size * 0.42, borderColor: color, transform: [{ rotate: '-45deg' }] }]} />
        </View>
      );
    case 'settings':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          {[0, 1, 2].map((row) => (
            <View key={row} style={[styles.sliderRow, { width: size * 0.8 }]}>
              <View style={[styles.sliderTrack, { backgroundColor: color }]} />
              <View
                style={[
                  styles.sliderKnob,
                  { backgroundColor: color, left: row === 0 ? size * 0.16 : row === 1 ? size * 0.46 : size * 0.28 },
                ]}
              />
            </View>
          ))}
        </View>
      );
    case 'copy':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.copyBack, { borderColor: color, width: size * 0.52, height: size * 0.62 }]} />
          <View style={[styles.copyFront, { borderColor: color, width: size * 0.52, height: size * 0.62 }]} />
        </View>
      );
    case 'timer':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.timerCircle, { borderColor: color, width: size * 0.76, height: size * 0.76 }]}>
            <View style={[styles.timerHand, { backgroundColor: color }]} />
          </View>
        </View>
      );
    case 'sort':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.sortArrow, { borderColor: color, transform: [{ rotate: '45deg' }], marginTop: -size * 0.14 }]} />
          <View style={[styles.sortArrow, { borderColor: color, transform: [{ rotate: '-135deg' }], marginTop: size * 0.14 }]} />
        </View>
      );
    case 'close':
      return (
        <View style={[styles.iconBox, { width: size, height: size }, style]}>
          <View style={[styles.closeLine, { backgroundColor: color, width: size * 0.72, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.closeLine, { backgroundColor: color, width: size * 0.72, transform: [{ rotate: '-45deg' }] }]} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    borderLeftWidth: strokes.control,
    borderBottomWidth: strokes.control,
    transform: [{ rotate: '-45deg' }],
  },
  lockShackle: {
    borderTopLeftRadius: radii.pill,
    borderTopRightRadius: radii.pill,
    borderWidth: strokes.control,
    borderBottomWidth: 0,
    marginBottom: -spacing.xxs,
  },
  lockBody: {
    borderRadius: spacing.xs,
  },
  warningTriangle: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderStyle: 'solid',
  },
  warningBang: {
    position: 'absolute',
    top: '34%',
    fontWeight: '900',
    fontFamily: fontFamily.body,
  },
  plugProng: {
    width: 2,
    marginHorizontal: 2,
  },
  plugBody: {
    borderRadius: spacing.xs,
  },
  plugStem: {
    borderRadius: spacing.xxs,
  },
  crownTip: {
    marginHorizontal: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  crownBase: {
    borderRadius: 2,
    marginTop: -1,
  },
  starLine: {
    position: 'absolute',
    borderRadius: radii.pill,
  },
  flagPole: {
    position: 'absolute',
    left: '24%',
    width: 2,
    borderRadius: 1,
  },
  flagCloth: {
    position: 'absolute',
    left: '32%',
    top: '12%',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderStyle: 'solid',
  },
  chevron: {
    borderRightWidth: strokes.control,
    borderTopWidth: strokes.control,
  },
  sliderRow: {
    height: '30%',
    justifyContent: 'center',
  },
  sliderTrack: {
    height: 2,
    borderRadius: 1,
    width: '100%',
  },
  sliderKnob: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  copyBack: {
    position: 'absolute',
    top: 1,
    left: 1,
    borderWidth: 1.5,
    borderRadius: 2,
  },
  copyFront: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    borderWidth: 1.5,
    borderRadius: 2,
    backgroundColor: colors.cream,
  },
  timerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.control,
    borderRadius: radii.pill,
  },
  timerHand: {
    width: 1.5,
    height: '28%',
    marginTop: '-10%',
    borderRadius: 1,
  },
  sortArrow: {
    width: 6,
    height: 6,
    borderRightWidth: 2,
    borderBottomWidth: 2,
  },
  closeLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
  },
});
