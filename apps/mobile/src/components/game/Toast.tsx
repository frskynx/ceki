import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontFamily, elevation, motion, radii, sizes, spacing, strokes, textSize } from '../../theme/tokens';
import { GameIcon } from '../GameIcon';

export type ToastVariant = 'error' | 'info';

interface ToastProps {
  message: string;
  variant?: ToastVariant;
  style?: StyleProp<ViewStyle>;
}

export function Toast({ message, variant = 'error', style }: ToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (cancelled) return;
        if (reduced) {
          opacity.setValue(1);
          return;
        }
        Animated.timing(opacity, {
          toValue: 1,
          duration: motion.toastMotion,
          useNativeDriver: true,
        }).start();
      })
      .catch(() => opacity.setValue(1));
    return () => {
      cancelled = true;
    };
  }, [opacity, message]);

  return (
    <View pointerEvents="none" style={[styles.wrapper, style]}>
      <Animated.View
        accessibilityRole={variant === 'error' ? 'alert' : 'text'}
        accessibilityLiveRegion={variant === 'error' ? 'assertive' : 'polite'}
        style={[styles.toast, variant === 'info' && styles.info, { opacity }]}
      >
        {variant === 'error'
          ? <GameIcon name="warning" size={16} color={colors.ink} />
          : <GameIcon name="check" size={14} color={colors.ink} />}
        <Text numberOfLines={2} style={[styles.text, variant === 'info' && styles.infoText]}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: sizes.toast.maxWidth,
    minHeight: sizes.toast.height,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.dangerInk,
    borderRadius: radii.pill,
    backgroundColor: colors.errorBg,
    elevation: elevation.card,
  },
  info: {
    borderColor: colors.ink,
    backgroundColor: colors.cream,
  },
  text: {
    flexShrink: 1,
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  infoText: {
    color: colors.ink,
  },
});
