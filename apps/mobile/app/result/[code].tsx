import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ApiError } from '../../src/api/client';
import { secondsRemainingFromDeadline } from '../../src/api/server-view';
import { ActionButton } from '../../src/components/ActionButton';
import { Panel, Screen } from '../../src/components/Screen';
import { MatchResultScreen } from '../../src/features/result/MatchResultScreen';
import { resultModelFromView } from '../../src/features/result/model';
import { normalizeRoomCode } from '../../src/features/room/room-code';
import { id, messageForApiError } from '../../src/i18n/id';
import { useServerViewStream } from '../../src/sse/use-server-view-stream';
import { useApp } from '../../src/state/app-context';
import { colors, fontFamily, motion, spacing, textSize } from '../../src/theme/tokens';

export default function ResultRoute() {
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const rawCode = Array.isArray(params.code) ? params.code[0] : params.code;
  const roomCode = useMemo(() => rawCode === undefined ? null : normalizeRoomCode(rawCode), [rawCode]);
  const { api, session, retryConnection, runApi } = useApp();
  const { snapshot, streamConnected } = useServerViewStream(session?.token ?? null, api, retryConnection);
  const view = snapshot?.view ?? null;
  const roomMatches = view !== null && view.roomCode === roomCode;
  const [readyBusy, setReadyBusy] = useState(false);
  const [readyRequested, setReadyRequested] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());
  const matchIndex = view?.game?.match?.matchIndex ?? null;

  useEffect(() => {
    setReadyRequested(false);
    setErrorMessage('');
  }, [matchIndex, roomCode]);

  useEffect(() => {
    if (roomCode === null || view === null || !roomMatches) return;
    if (view.phase === 'waiting' || view.phase === 'countdown') {
      router.replace(`/room/${roomCode}/waiting`);
    } else if (view.phase === 'playing') {
      router.replace(`/game/${roomCode}`);
    }
  }, [roomCode, roomMatches, view]);

  useEffect(() => {
    const deadline = view?.countdownEndsAt ?? null;
    setNowMs(Date.now());
    if (deadline === null) return;
    const timer = setInterval(() => setNowMs(Date.now()), motion.countdownTick);
    return () => clearInterval(timer);
  }, [view?.countdownEndsAt]);

  const model = view !== null && view.game !== null ? resultModelFromView(view.game, view.viewerSeat) : null;
  const ownSeat = view?.seats.find((seat) => seat.seat === view.viewerSeat) ?? null;

  const handleReadyNext = async () => {
    if (session === null || readyBusy) return;
    setReadyBusy(true);
    setErrorMessage('');
    try {
      await runApi(() => api.readyNext(session.token));
      setReadyRequested(true);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
    } finally {
      setReadyBusy(false);
    }
  };

  const handleExit = async () => {
    if (session !== null) {
      try {
        await runApi(() => api.leaveRoom(session.token));
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
        return;
      }
    }
    router.replace('/menu');
  };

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

  if (view.phase !== 'results' || model === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.game.matchEndedTitle}</Text>
        </Panel>
      </Screen>
    );
  }

  const ownReady = ownSeat?.readyNext === true || readyRequested;
  const readySeats = view.seats.map((seat) => ({
    seat: seat.seat,
    name: seat.name,
    readyNext: seat.readyNext || (seat.seat === view.viewerSeat && readyRequested),
  }));
  const countdownSeconds = view.countdownEndsAt === null
    ? null
    : secondsRemainingFromDeadline(
        view.countdownEndsAt,
        view.serverTime,
        snapshot?.receivedAt ?? Date.now(),
        nowMs,
      );

  return (
    <MatchResultScreen
      model={model}
      primaryAction={model.finished ? undefined : {
        label: ownReady ? id.result.waitingOthers : id.result.readyNext,
        disabled: readyBusy || ownReady,
        onPress: () => { void handleReadyNext(); },
      }}
      readySeats={model.finished ? undefined : readySeats}
      countdownSeconds={model.finished ? null : countdownSeconds}
      onExit={() => { void handleExit(); }}
      exitLabel={model.finished ? id.result.exitFinished : id.result.exitMatch}
      exitVariant={model.finished ? 'danger' : 'secondary'}
      errorMessage={errorMessage}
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
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
    gap: spacing.sm,
  },
});
