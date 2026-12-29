import { TAKEOVER_CODE_LENGTH } from '@ceki/engine';
import { useMemo, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { id } from '../../i18n/id';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize, touch } from '../../theme/tokens';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { ActionButton } from '../ActionButton';
import { GameIcon } from '../GameIcon';

interface TakeoverOverlayProps {
  challenge: string;
  busy: boolean;
  errorMessage: string;
  onSubmit: (code: string) => void | Promise<void>;
}

export function TakeoverOverlay({ challenge, busy, errorMessage, onSubmit }: TakeoverOverlayProps) {
  const [code, setCode] = useState('');
  const reducedMotion = useReducedMotion();
  const chars = useMemo(() => challenge.split(''), [challenge]);
  const complete = code.length === TAKEOVER_CODE_LENGTH;

  const changeCode = (value: string) => {
    const filtered = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, TAKEOVER_CODE_LENGTH);
    setCode(filtered);
  };

  return (
    <Modal visible transparent={false} animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={() => undefined} statusBarTranslucent>
      <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
        <View testID="takeover-overlay" style={styles.overlay} accessibilityViewIsModal>
          <View style={styles.panel}>
            <View style={styles.warningBadge}>
              <GameIcon name="lock" size={24} color={colors.ink} />
            </View>
            <Text accessibilityRole="header" style={styles.text}>
              {id.game.takeoverText}
            </Text>
            <View style={styles.codeRow} accessible accessibilityLabel={`Kode: ${challenge}`}>
              {chars.map((char, index) => (
                <View key={`${char}-${index}`} style={styles.codeBox}>
                  <Text style={styles.codeChar} allowFontScaling={false}>{char}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.inputLabel}>{id.game.takeoverInputLabel}</Text>
            <TextInput
              accessibilityLabel={id.game.takeoverInputLabel}
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!busy}
              maxLength={TAKEOVER_CODE_LENGTH}
              onChangeText={changeCode}
              placeholder={'•'.repeat(TAKEOVER_CODE_LENGTH)}
              placeholderTextColor={colors.inkSoft}
              style={styles.input}
              value={code}
            />
            {!!errorMessage && (
              <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
                {errorMessage}
              </Text>
            )}
            <ActionButton
              label={id.game.takeoverSubmit}
              disabled={!complete || busy}
              onPress={() => void onSubmit(code)}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.scrim,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  panel: {
    width: '100%',
    maxWidth: sizes.dialog.maxWidth,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.panel,
    backgroundColor: colors.cream,
    elevation: elevation.dialog,
  },
  warningBadge: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    backgroundColor: colors.yellow,
  },
  text: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
    lineHeight: textSize.section + spacing.xs,
    textAlign: 'center',
  },
  codeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  codeBox: {
    width: sizes.takeover.codeBoxSize,
    height: sizes.takeover.codeBoxSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.small,
    backgroundColor: colors.yellowPale,
  },
  codeChar: {
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.timerCode,
    fontWeight: '700',
  },
  inputLabel: {
    alignSelf: 'flex-start',
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  input: {
    alignSelf: 'stretch',
    minHeight: sizes.takeover.inputHeight,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.section,
    letterSpacing: spacing.sm,
    textAlign: 'center',
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
});
