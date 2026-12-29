import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReducedMotion } from '../hooks/use-reduced-motion';

import { id } from '../i18n/id';
import { colors, elevation, fontFamily, radii, spacing, strokes, textSize, touch } from '../theme/tokens';
import { ActionButton } from './ActionButton';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  embedded?: boolean;
}

function DialogContent({ title, body, confirmLabel, onCancel, onConfirm }: Omit<ConfirmDialogProps, 'visible' | 'embedded'>) {
  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Pressable
        accessibilityLabel={id.common.close}
        accessibilityRole="button"
        onPress={onCancel}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.dialog}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <View style={styles.actions}>
          <ActionButton label={id.common.cancel} onPress={onCancel} variant="secondary" style={styles.action} />
          <ActionButton label={confirmLabel} onPress={onConfirm} variant="danger" style={styles.action} />
        </View>
      </View>
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  onCancel,
  onConfirm,
  embedded = false,
}: ConfirmDialogProps) {
  const reducedMotion = useReducedMotion();

  if (embedded) {
    if (!visible) return null;
    return (
      <View style={StyleSheet.absoluteFill}>
        <DialogContent title={title} body={body} confirmLabel={confirmLabel} onCancel={onCancel} onConfirm={onConfirm} />
      </View>
    );
  }
  return (
    <Modal transparent animationType={reducedMotion ? 'none' : 'fade'} visible={visible} onRequestClose={onCancel}>
      <DialogContent title={title} body={body} confirmLabel={confirmLabel} onCancel={onCancel} onConfirm={onConfirm} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.scrim,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    gap: spacing.md,
    padding: spacing.xl,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.panel,
    backgroundColor: colors.cream,
    elevation: elevation.panel,
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  action: {
    flex: 1,
    minHeight: touch.minimum,
    borderRadius: radii.button,
  },
});
