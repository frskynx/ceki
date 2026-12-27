import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { ApiError } from '../src/api/client';
import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { filterRoomCodeInput, normalizeRoomCode } from '../src/features/room/room-code';
import { id, messageForApiError } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, fontFamily, radii, spacing, strokes, textSize, touch } from '../src/theme/tokens';

export default function RoomRoute() {
  const { api, session, user, runApi } = useApp();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const playerName = user?.displayName ?? id.menu.guest;

  const createRoom = async () => {
    if (session === null) {
      setErrorMessage(id.errors.network);
      return;
    }
    setBusy(true);
    setErrorMessage('');
    try {
      const roomCode = await runApi(() => api.createRoom(session.token, playerName));
      router.replace(`/room/${roomCode}/waiting`);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  const joinRoom = async () => {
    if (session === null) {
      setErrorMessage(id.errors.network);
      return;
    }
    const normalizedCode = normalizeRoomCode(code);
    if (normalizedCode === null) {
      setErrorMessage(messageForApiError('invalid_room_code'));
      return;
    }
    setBusy(true);
    setErrorMessage('');
    try {
      const roomCode = await runApi(() => api.joinRoom(session.token, normalizedCode, playerName));
      router.replace(`/room/${roomCode}/waiting`);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.room.title}</Text>
      <Panel>
        <Text style={styles.sectionTitle}>{id.room.createTitle}</Text>
        <Text style={styles.body}>{id.room.createBody}</Text>
        <Text style={styles.label}>{id.room.name}</Text>
        <Text accessibilityLabel={`${id.room.name}: ${playerName}`} numberOfLines={1} style={styles.profileName}>{playerName}</Text>
        <Text style={styles.hint}>{id.room.nameHint}</Text>
        <ActionButton label={id.room.create} onPress={() => void createRoom()} disabled={busy} />
      </Panel>
      <Panel>
        <Text style={styles.sectionTitle}>{id.room.joinTitle}</Text>
        <Text style={styles.body}>{id.room.joinBody}</Text>
        <Text style={styles.label}>{id.room.code}</Text>
        <TextInput
          accessibilityLabel={id.room.code}
          autoCapitalize="characters"
          autoCorrect={false}
          onChangeText={(value) => {
            setCode(filterRoomCodeInput(value));
            setErrorMessage('');
          }}
          placeholder={id.room.codeHint}
          placeholderTextColor={colors.inkSoft}
          style={styles.codeInput}
          value={code}
        />
        <Text style={styles.hint}>{id.room.codeHint}</Text>
        <ActionButton label={id.room.join} onPress={() => void joinRoom()} disabled={busy} variant="secondary" />
      </Panel>
      {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
      <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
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
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  label: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  profileName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  hint: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
  },
  codeInput: {
    minHeight: touch.minimum + spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.control,
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.body,
    letterSpacing: spacing.xs,
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
});
