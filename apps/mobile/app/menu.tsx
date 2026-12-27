import { router } from 'expo-router';

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { id } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, elevation, fontFamily, radii, spacing, strokes, textSize, touch } from '../src/theme/tokens';

interface MenuItemProps {
  title: string;
  subtitle: string;
  onPress?: () => void;
  primary?: boolean;
  disabled?: boolean;
}

function MenuItem({ title, subtitle, onPress, primary = false, disabled = false }: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        primary && styles.menuPrimary,
        disabled && styles.menuDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={styles.menuTitle}>{title}</Text>
      <Text style={styles.menuSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export default function MenuRoute() {
  const { user, connected } = useApp();
  const isGuest = user?.kind !== 'google';
  const name = user?.displayName ?? id.menu.guest;
  const profileCaption = user?.kind === 'google' ? user.email ?? id.menu.googleCaption : id.menu.guestCaption;

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.heading}>{id.menu.title}</Text>
      <Panel>
        <View style={styles.profileRow}>
          <View style={[styles.avatar, user?.kind === 'google' && styles.googleAvatar]}>
            <Text style={styles.avatarText}>{name.slice(0, 1).toLocaleUpperCase()}</Text>
          </View>
          <View style={styles.profileText}>
            <Text numberOfLines={1} style={styles.profileName} accessibilityLabel={name}>{name}</Text>
            <Text numberOfLines={1} style={styles.profileCaption}>{profileCaption}</Text>
          </View>
          {user?.kind === 'google' && (
            <Text accessibilityLabel={id.menu.googleBadge} style={styles.profileBadge}>{id.menu.googleBadge}</Text>
          )}
        </View>
        {isGuest && <ActionButton label={id.menu.signIn} onPress={() => router.push('/auth')} variant="secondary" />}
      </Panel>
      <View accessibilityLiveRegion="polite" style={[styles.connection, connected ? styles.online : styles.offline]}>
        <Text style={styles.connectionText}>{connected ? id.common.connected : id.common.disconnected}</Text>
      </View>

      <MenuItem title={id.menu.ai} subtitle={id.menu.aiSubtitle} onPress={() => router.push('/ai')} />
      <MenuItem title={id.menu.publicPlay} subtitle={id.menu.publicPlaySubtitle} disabled />
      <MenuItem title={id.menu.room} subtitle={id.menu.roomSubtitle} onPress={() => router.push('/room')} primary />
      <MenuItem title={id.menu.history} subtitle={id.menu.historySubtitle} onPress={() => router.push('/history')} />
      <MenuItem title={id.menu.settings} subtitle={id.menu.settingsSubtitle} onPress={() => router.push('/settings')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.disabledBg,
  },
  googleAvatar: {
    backgroundColor: colors.yellow,
  },
  avatarText: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  profileText: {
    flex: 1,
    gap: spacing.xxs,
  },
  profileName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  profileCaption: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  profileBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  connection: {
    minHeight: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
  },
  online: {
    backgroundColor: colors.limeLight,
  },
  offline: {
    backgroundColor: colors.dangerBg,
  },
  connectionText: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  menuItem: {
    minHeight: touch.minimum + spacing.xxl,
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderWidth: strokes.panel,
    borderColor: colors.ink,
    borderRadius: radii.button,
    backgroundColor: colors.cream,
    elevation: elevation.button,
  },
  menuPrimary: {
    backgroundColor: colors.yellow,
  },
  menuDisabled: {
    backgroundColor: colors.disabledBg,
    elevation: 0,
    opacity: 0.72,
  },
  menuTitle: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  menuSubtitle: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ translateY: spacing.xxs }],
  },
});
