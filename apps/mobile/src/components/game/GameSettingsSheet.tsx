import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { id } from '../../i18n/id';
import {
  colors,
  elevation,
  fontFamily,
  motion,
  radii,
  sizes,
  spacing,
  strokes,
  textSize,
  touch,
} from '../../theme/tokens';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { ActionButton } from '../ActionButton';
import { ConfirmDialog } from '../ConfirmDialog';
import { GameIcon } from '../GameIcon';

interface GameSettingsSheetProps {
  visible: boolean;
  roomCode: string | null;
  matchIndex: number | null;
  targetScore: number;
  userName: string;
  userKind: 'google' | 'guest';
  userId: string;
  haptics: boolean;
  localMode?: boolean;
  exitBody?: string | undefined;
  onToggleHaptics: (enabled: boolean) => void;
  onClose: () => void;
  onExit: () => void;
}

export function GameSettingsSheet({
  visible,
  roomCode,
  matchIndex,
  targetScore,
  userName,
  userKind,
  userId,
  haptics,
  localMode = false,
  exitBody,
  onToggleHaptics,
  onClose,
  onExit,
}: GameSettingsSheetProps) {
  const [exitVisible, setExitVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const reducedMotion = useReducedMotion();
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (copyTimer.current !== null) clearTimeout(copyTimer.current);
  }, []);

  useEffect(() => {
    if (!visible) setExitVisible(false);
  }, [visible]);

  const copyCode = async () => {
    if (roomCode === null) return;
    try {
      await Clipboard.setStringAsync(roomCode);
      setCopied(true);
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => {
        setCopied(false);
        copyTimer.current = null;
      }, motion.dialog * 8);
    } catch {
      setCopied(false);
    }
  };

  const closeTop = () => {
    if (exitVisible) setExitVisible(false);
    else onClose();
  };

  return (
    <Modal transparent animationType={reducedMotion ? 'none' : 'fade'} visible={visible} onRequestClose={closeTop} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={id.common.close}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View testID="game-settings" style={styles.panel} accessibilityViewIsModal={!exitVisible}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text accessibilityRole="header" style={styles.title}>{id.game.settingsTitle}</Text>
              <Text style={styles.caption}>{id.common.saved}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={id.common.close}
              onPress={onClose}
              style={styles.closeButton}
            >
              <GameIcon name="close" size={16} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{id.game.account}</Text>
              <View style={styles.accountRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{userName.slice(0, 1).toLocaleUpperCase()}</Text>
                </View>
                <View style={styles.accountText}>
                  <Text numberOfLines={1} style={styles.accountName} accessibilityLabel={userName}>{userName}</Text>
                  <Text style={styles.accountKind}>{userKind === 'google' ? id.menu.googleBadge : id.menu.guest}</Text>
                </View>
                <View style={styles.idPill}>
                  <Text style={styles.idLabel}>{id.game.accountIdLabel}</Text>
                  <Text numberOfLines={1} style={styles.idValue}>{userId.slice(0, 8)}</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.cardTitle}>{id.game.vibration}</Text>
                  <Text style={styles.rowCaption}>{id.settings.hapticsCaption}</Text>
                </View>
                <Text style={styles.stateText}>{haptics ? id.settings.enabled : id.settings.disabled}</Text>
                <Switch
                  accessibilityLabel={id.game.vibration}
                  accessibilityRole="switch"
                  hitSlop={{ top: spacing.sm, bottom: spacing.sm, left: spacing.sm, right: spacing.sm }}
                  onValueChange={onToggleHaptics}
                  thumbColor={colors.cream}
                  trackColor={{ false: colors.disabledBg, true: colors.lime }}
                  value={haptics}
                />
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.roomRow}>
                <View style={styles.roomCodeGroup}>
                  <Text style={styles.microLabel}>{localMode ? id.ai.localModeLabel : id.game.roomCodeLabel}</Text>
                  <Text style={[styles.roomCode, localMode && styles.localModeValue]} numberOfLines={1}>
                    {localMode ? id.ai.localModeValue : roomCode ?? '-'}
                  </Text>
                </View>
                {!localMode && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={copied ? id.game.copied : id.game.copy}
                    disabled={roomCode === null}
                    onPress={() => void copyCode()}
                    style={({ pressed }) => [styles.copyButton, pressed && styles.pressed]}
                  >
                    <GameIcon name="copy" size={14} color={colors.ink} />
                    <Text style={styles.copyLabel}>{id.game.copy}</Text>
                  </Pressable>
                )}
                <View style={styles.divider} />
                <View style={styles.matchGroup}>
                  <Text style={styles.microLabel}>{id.game.matchLabel}</Text>
                  <Text style={styles.matchText} numberOfLines={1}>
                    {matchIndex === null ? '-' : id.game.matchNumber(matchIndex)}
                  </Text>
                  <Text style={styles.targetText}>{id.game.targetLabel(targetScore)}</Text>
                </View>
              </View>
            </View>

            <ActionButton
              label={id.game.exitMatch}
              variant="danger"
              onPress={() => setExitVisible(true)}
            />
          </ScrollView>
        </View>
        <ConfirmDialog
          embedded
          visible={exitVisible}
          title={id.game.exitTitle}
          body={exitBody ?? id.game.exitBody}
          confirmLabel={id.game.exitConfirm}
          onCancel={() => setExitVisible(false)}
          onConfirm={() => {
            setExitVisible(false);
            onExit();
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    backgroundColor: colors.scrim,
  },
  panel: {
    width: '100%',
    maxWidth: sizes.dialog.maxWidth - spacing.xl,
    maxHeight: '92%',
    padding: spacing.lg,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.large,
    backgroundColor: colors.sheetTop,
    elevation: elevation.panel,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: spacing.xxs,
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  caption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '700',
  },
  closeButton: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.creamDeep,
  },
  content: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  card: {
    padding: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.button,
    backgroundColor: colors.cream,
    gap: spacing.xs,
  },
  cardTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    backgroundColor: colors.seatYellow,
  },
  avatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  accountText: {
    flex: 1,
    gap: spacing.xxs,
  },
  accountName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  accountKind: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  idPill: {
    maxWidth: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.yellowPale,
  },
  idLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro - 1,
    fontWeight: '900',
  },
  idValue: {
    flexShrink: 1,
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.micro - 1,
  },
  row: {
    minHeight: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  rowCaption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  stateText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  roomCodeGroup: {
    flex: 1,
    gap: spacing.xxs,
  },
  microLabel: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  roomCode: {
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.section,
    fontWeight: '700',
    letterSpacing: spacing.xs,
  },
  localModeValue: {
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    letterSpacing: 0,
  },
  copyButton: {
    minWidth: touch.minimum,
    minHeight: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.creamDeep,
  },
  copyLabel: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
  },
  pressed: {
    transform: [{ translateY: spacing.xxs }],
  },
  divider: {
    width: strokes.thin,
    alignSelf: 'stretch',
    backgroundColor: colors.line,
  },
  matchGroup: {
    flex: 1,
    gap: spacing.xxs,
  },
  matchText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  targetText: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
});
