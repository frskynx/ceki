import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ActionButton } from '../src/components/ActionButton';
import { ConfirmDialog } from '../src/components/ConfirmDialog';
import { Panel, Screen } from '../src/components/Screen';
import { ApiError } from '../src/api/client';
import { id, messageForApiError } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, fontFamily, radii, spacing, strokes, textSize, touch, motion } from '../src/theme/tokens';

export default function SettingsRoute() {
  const { user, preferences, setHaptics, updateDisplayName, logout } = useApp();
  const [nameValue, setNameValue] = useState(user?.displayName ?? id.menu.guest);
  const [nameError, setNameError] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isGoogle = user?.kind === 'google';

  useEffect(() => {
    setNameValue(user?.displayName ?? id.menu.guest);
  }, [user?.displayName]);

  useEffect(() => () => {
    if (saveTimer.current !== null) clearTimeout(saveTimer.current);
  }, []);

  const changeName = (value: string) => {
    setNameValue(value);
    setNameError('');
    if (saveTimer.current !== null) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void updateDisplayName(value).catch((error: unknown) => {
        setNameError(error instanceof ApiError ? messageForApiError(error.code) : id.settings.saveNameError);
      });
    }, motion.preferenceDebounce);
  };

  const toggleHaptics = (enabled: boolean) => {
    void setHaptics(enabled).catch(() => setNameError(id.errors.generic));
    if (preferences.haptics) void Haptics.selectionAsync().catch(() => undefined);
  };

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.settings.title}</Text>
      <Panel>
        <Text style={styles.sectionTitle}>{id.settings.account}</Text>
        <Text style={styles.nameLabel}>{id.settings.displayName}</Text>
        <TextInput
          accessibilityLabel={id.settings.displayName}
          autoCapitalize="words"
          autoCorrect={false}
          onChangeText={changeName}
          onSubmitEditing={() => undefined}
          returnKeyType="done"
          style={styles.input}
          value={nameValue}
        />
        <Text style={styles.hint}>{id.settings.nameHint}</Text>
        {!!nameError && <Text accessibilityRole="alert" style={styles.error}>{nameError}</Text>}
        <View style={styles.accountRow}>
          <Text numberOfLines={1} style={styles.accountText}>
            {user?.email ?? (isGoogle ? id.menu.googleCaption : id.menu.guestCaption)}
          </Text>
          <Text style={styles.accountType}>{isGoogle ? id.menu.googleBadge : id.menu.guest}</Text>
        </View>
        {isGoogle
          ? <ActionButton label={id.settings.logout} variant="secondary" onPress={() => {
            setBusy(true);
            void logout().catch(() => setNameError(id.errors.generic)).finally(() => setBusy(false));
          }} disabled={busy} />
          : <ActionButton label={id.menu.signIn} variant="secondary" onPress={() => router.push('/auth')} />}
      </Panel>
      <Panel>
        <View style={styles.preferenceRow}>
          <View style={styles.preferenceText}>
            <Text style={styles.sectionTitle}>{id.settings.haptics}</Text>
            <Text style={styles.hint}>{id.settings.hapticsCaption}</Text>
          </View>
          <Switch
            accessibilityLabel={id.settings.haptics}
            accessibilityRole="switch"
            hitSlop={{ top: spacing.sm, bottom: spacing.sm, left: spacing.sm, right: spacing.sm }}
            onValueChange={toggleHaptics}
            thumbColor={colors.cream}
            trackColor={{ false: colors.disabledBg, true: colors.lime }}
            value={preferences.haptics}
          />
        </View>
        <Text style={styles.saved}>{id.common.saved}</Text>
      </Panel>
      <ActionButton label={id.settings.exit} variant="danger" onPress={() => setDialogVisible(true)} />
      <ActionButton label={id.common.back} variant="secondary" onPress={() => router.back()} />
      <ConfirmDialog
        visible={dialogVisible}
        title={id.settings.exitTitle}
        body={id.settings.exitBody}
        confirmLabel={id.settings.exit}
        onCancel={() => setDialogVisible(false)}
        onConfirm={() => {
          setDialogVisible(false);
          BackHandler.exitApp();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  nameLabel: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  input: {
    minHeight: touch.minimum,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
  },
  hint: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: strokes.thin,
    borderColor: colors.line,
  },
  accountText: {
    flex: 1,
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  accountType: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  preferenceRow: {
    minHeight: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  preferenceText: {
    flex: 1,
    gap: spacing.xs,
  },
  saved: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    textAlign: 'center',
  },
});
