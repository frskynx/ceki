
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, elevation, fontFamily, radii, spacing, strokes, textSize, touch } from '../theme/tokens';

type Variant = 'primary' | 'secondary' | 'danger';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: ViewStyle;
}

const backgroundByVariant: Record<Variant, string> = {
  primary: colors.yellow,
  secondary: colors.creamDeep,
  danger: colors.redDeep,
};

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: disabled ? colors.disabledBg : backgroundByVariant[variant] },
        variant === 'danger' && styles.danger,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.label, variant === 'danger' && styles.dangerLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.button,
    elevation: elevation.button,
  },
  label: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.button,
    fontWeight: '800',
    textAlign: 'center',
  },
  danger: {
    borderColor: colors.redDeep,
  },
  dangerLabel: {
    color: colors.white,
  },
  pressed: {
    elevation: 0,
    transform: [{ translateY: spacing.xxs }],
  },
  disabled: {
    elevation: 0,
    opacity: 0.72,
  },
});
