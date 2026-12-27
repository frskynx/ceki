
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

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
}

export function ConfirmDialog({ visible, title, body, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View style={styles.overlay} accessibilityViewIsModal>
        <Pressable
          accessibilityLabel={id.common.close}
          accessibilityRole="button"
          onPress={onCancel}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.dialog}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <Text style={styles.body}>{body}</Text>
          <View style={styles.actions}>
            <ActionButton label={id.common.cancel} onPress={onCancel} variant="secondary" style={styles.action} />
            <ActionButton label={confirmLabel} onPress={onConfirm} variant="danger" style={styles.action} />
          </View>
        </View>
      </View>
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
