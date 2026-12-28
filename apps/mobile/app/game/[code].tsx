import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ActionButton } from '../../src/components/ActionButton';
import { Panel, Screen } from '../../src/components/Screen';
import { GameScreen } from '../../src/features/game/GameScreen';
import { normalizeRoomCode } from '../../src/features/room/room-code';
import { id } from '../../src/i18n/id';
import { useServerViewStream } from '../../src/sse/use-server-view-stream';
import { useApp } from '../../src/state/app-context';
import { colors, fontFamily, spacing, textSize } from '../../src/theme/tokens';

export default function GameRoute() {
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const rawCode = Array.isArray(params.code) ? params.code[0] : params.code;
  const roomCode = useMemo(() => rawCode === undefined ? null : normalizeRoomCode(rawCode), [rawCode]);
  const { api, session, retryConnection, runApi, preferences, setHaptics } = useApp();
  const { snapshot, streamConnected } = useServerViewStream(session?.token ?? null, api, retryConnection);
  const view = snapshot?.view ?? null;
  const roomMatches = view !== null && view.roomCode === roomCode;

  useEffect(() => {
    if (roomCode === null || view === null || !roomMatches) return;
    if (view.phase === 'waiting' || view.phase === 'countdown') {
      router.replace(`/room/${roomCode}/waiting`);
    }
  }, [roomCode, roomMatches, view]);

  if (roomCode === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.unknownTitle}</Text>
          <Text style={styles.body}>{id.room.unknownBody}</Text>
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view === null || session === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.game.loadingTable}</Text>
          <Text style={styles.body}>{streamConnected ? id.common.connected : id.game.reconnecting}</Text>
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} variant="secondary" />
        </Panel>
      </Screen>
    );
  }

  if (!roomMatches) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.unknownTitle}</Text>
          <Text style={styles.body}>{id.room.unknownBody}</Text>
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view.phase === 'burned') {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.game.roomEndedTitle}</Text>
          <Text style={styles.body}>{id.game.roomEndedBody}</Text>
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view.phase === 'results') {
    const match = view.game?.match ?? null;
    const reason = match?.endReason === 'ceki'
      ? id.game.endReasonCeki
      : match?.endReason === 'explosion'
        ? id.game.endReasonExplosion
        : match?.endReason === 'deck_empty'
          ? id.game.endReasonDeckEmpty
          : '';
    const winner = match?.endReason === 'ceki' && match.endSeat !== null
      ? view.seats.find((seat) => seat.seat === match.endSeat)?.name ?? null
      : null;
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.game.matchEndedTitle}</Text>
          {reason !== '' && <Text style={styles.reason}>{reason}</Text>}
          {winner !== null && <Text style={styles.body}>{id.game.matchWinner(winner)}</Text>}
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view.phase === 'waiting' || view.phase === 'countdown') {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.game.loadingTable}</Text>
        </Panel>
      </Screen>
    );
  }

  if (view.phase === 'idle' || view.game === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.unknownTitle}</Text>
          <Text style={styles.body}>{id.room.unknownBody}</Text>
          <ActionButton label={id.game.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  return (
    <GameScreen
      view={view}
      receivedAt={snapshot?.receivedAt ?? Date.now()}
      streamConnected={streamConnected}
      session={session}
      api={api}
      runApi={runApi}
      preferences={preferences}
      setHaptics={setHaptics}
      onExitToMenu={() => router.replace('/menu')}
    />
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  reason: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
    textAlign: 'center',
  },
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
    gap: spacing.sm,
  },
});
