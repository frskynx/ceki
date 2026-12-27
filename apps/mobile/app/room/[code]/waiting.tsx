import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import EventSource from 'react-native-sse';
import { useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, StyleSheet, Text, View } from 'react-native';
import { LOBBY_COUNTDOWN_MS, MAX_PLAYERS, MIN_PLAYERS } from '@ceki/engine';

import { ApiError } from '../../../src/api/client';
import { decodeRoomSnapshot, secondsRemaining, type RoomSnapshot } from '../../../src/api/room-snapshot';
import { ActionButton } from '../../../src/components/ActionButton';
import { ConfirmDialog } from '../../../src/components/ConfirmDialog';
import { Panel, Screen } from '../../../src/components/Screen';
import { normalizeRoomCode } from '../../../src/features/room/room-code';
import { id, messageForApiError } from '../../../src/i18n/id';
import { useApp } from '../../../src/state/app-context';
import { colors, fontFamily, motion, radii, spacing, strokes, textSize, touch } from '../../../src/theme/tokens';

interface ReceivedSnapshot {
  view: RoomSnapshot;
  receivedAt: number;
}

const COUNTDOWN_SEGMENTS = Math.ceil(LOBBY_COUNTDOWN_MS / motion.countdownTick);

export default function WaitingRoomRoute() {
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const rawCode = Array.isArray(params.code) ? params.code[0] : params.code;
  const roomCode = useMemo(() => rawCode === undefined ? null : normalizeRoomCode(rawCode), [rawCode]);
  const { api, session, retryConnection, runApi, preferences } = useApp();
  const [snapshot, setSnapshot] = useState<ReceivedSnapshot | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [leaveDialogVisible, setLeaveDialogVisible] = useState(false);

  useEffect(() => {
    if (session === null) {
      setStreamConnected(false);
      return;
    }

    let active = AppState.currentState === 'active';
    let current: EventSource<'state'> | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let retryAttempt = 0;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      reconnectTimer = null;
    };

    const scheduleReconnect = () => {
      if (!active || reconnectTimer !== null) return;
      const baseDelay = Math.min(motion.sseReconnectMax, motion.sseReconnect * 2 ** retryAttempt);
      retryAttempt = Math.min(retryAttempt + 1, 8);
      const jitter = Math.floor(Math.random() * motion.sseReconnectJitter);
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, baseDelay + jitter);
    };

    const connect = () => {
      if (!active) return;
      clearReconnectTimer();
      current?.close();
      let source: EventSource<'state'>;
      try {
        source = api.events(session.token);
      } catch {
        setStreamConnected(false);
        scheduleReconnect();
        return;
      }
      current = source;
      setStreamConnected(false);

      source.addEventListener('open', () => {
        if (current !== source) return;
        retryAttempt = 0;
        setStreamConnected(true);
      });
      source.addEventListener('state', (event) => {
        if (current !== source || event.data === null) return;
        let value: unknown;
        try {
          value = JSON.parse(event.data);
        } catch {
          return;
        }
        const decoded = decodeRoomSnapshot(value);
        if (decoded === null) return;
        setSnapshot({ view: decoded, receivedAt: Date.now() });
        setNowMs(Date.now());
        setStreamConnected(true);
      });
      source.addEventListener('error', (event) => {
        if (current !== source) return;
        source.close();
        setStreamConnected(false);
        if (event.type === 'error' && event.xhrStatus === 401) void retryConnection();
        scheduleReconnect();
      });
      source.addEventListener('close', () => {
        if (current === source) setStreamConnected(false);
      });
    };

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      active = state === 'active';
      if (active) {
        retryAttempt = 0;
        connect();
      } else {
        clearReconnectTimer();
        current?.close();
        current = null;
        setStreamConnected(false);
      }
    });

    connect();
    return () => {
      active = false;
      appStateSubscription.remove();
      clearReconnectTimer();
      current?.close();
      current = null;
    };
  }, [api, retryConnection, session?.token]);

  useEffect(() => {
    if (snapshot?.view.phase !== 'countdown') return;
    const timer = setInterval(() => setNowMs(Date.now()), motion.countdownTick);
    return () => clearInterval(timer);
  }, [snapshot?.view.phase]);

  const view = snapshot?.view ?? null;
  const roomMatches = view !== null && view.roomCode === roomCode;
  const waiting = roomMatches && (view.phase === 'waiting' || view.phase === 'countdown');
  const viewer = waiting ? view.seats.find((seat) => seat.seat === view.viewerSeat) ?? null : null;
  const remaining = snapshot === null ? 0 : secondsRemaining(snapshot.view, snapshot.receivedAt, nowMs);
  const lobbyFlowActive = waiting;

  useEffect(() => {
    if (!lobbyFlowActive) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeaveDialogVisible(true);
      return true;
    });
    return () => subscription.remove();
  }, [lobbyFlowActive]);

  const leaveRoom = async () => {
    setLeaveDialogVisible(false);
    if (session === null) {
      router.replace('/menu');
      return;
    }
    setBusy(true);
    setErrorMessage('');
    try {
      await runApi(() => api.leaveRoom(session.token));
      router.replace('/menu');
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  const toggleReady = async () => {
    if (session === null || viewer === null) return;
    setBusy(true);
    setErrorMessage('');
    if (preferences.haptics) void Haptics.selectionAsync().catch(() => undefined);
    try {
      await runApi(() => api.setReady(session.token, !viewer.ready));
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  const copyRoomCode = async () => {
    if (roomCode === null) return;
    try {
      await Clipboard.setStringAsync(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), motion.dialog);
    } catch {
      setErrorMessage(id.errors.generic);
    }
  };

  if (roomCode === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.unknownTitle}</Text>
          <Text style={styles.body}>{id.room.unknownBody}</Text>
          <ActionButton label={id.room.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view?.phase === 'burned' && roomMatches) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.burnedTitle}</Text>
          <Text style={styles.body}>{id.room.burnedBody}</Text>
          <ActionButton label={id.room.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view?.phase === 'playing' && roomMatches) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.startedTitle}</Text>
          <Text style={styles.body}>{id.room.startedBody}</Text>
          <ActionButton label={id.room.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (view?.phase === 'results' && roomMatches) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.endedTitle}</Text>
          <Text style={styles.body}>{id.room.endedBody}</Text>
          <ActionButton label={id.room.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  if (!waiting) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.room.unknownTitle}</Text>
          <Text style={styles.body}>{streamConnected ? id.room.unknownBody : id.room.reconnecting}</Text>
          <ActionButton label={id.room.returnMenu} onPress={() => router.replace('/menu')} />
        </Panel>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.room.waiting}</Text>
      <Panel style={styles.codePanel}>
        <View style={styles.codeTextGroup}>
          <Text style={styles.label}>{id.room.code}</Text>
          <Text accessibilityLabel={id.room.code} style={styles.roomCode}>{roomCode}</Text>
        </View>
        <ActionButton label={copied ? id.room.copied : id.room.copy} onPress={() => void copyRoomCode()} variant="secondary" style={styles.copyButton} />
      </Panel>
      {!streamConnected && <Text accessibilityLiveRegion="polite" style={styles.reconnecting}>{id.room.reconnecting}</Text>}
      {view.phase === 'countdown' && (
        <Panel style={styles.countdownPanel}>
          <View style={styles.countdownBadge}>
            <Text style={styles.countdownNumber}>{remaining}</Text>
          </View>
          <View style={styles.countdownTextGroup}>
            <Text style={styles.sectionTitle}>{id.room.countdownTitle}</Text>
            <Text style={styles.body}>{id.room.countdownRemaining(remaining)}</Text>
            <View style={styles.segments}>
              {Array.from({ length: COUNTDOWN_SEGMENTS }, (_, index) => (
                <View key={index} style={[styles.segment, index < remaining && styles.segmentActive]} />
              ))}
            </View>
          </View>
        </Panel>
      )}
      {view.phase === 'waiting' && view.seats.length >= MIN_PLAYERS && (
        <Panel style={styles.pausedPanel}>
          <Text style={styles.sectionTitle}>{id.room.countdownPaused}</Text>
          <Text style={styles.body}>{id.room.countdownPausedBody}</Text>
        </Panel>
      )}
      <View style={styles.seatList}>
        {Array.from({ length: MAX_PLAYERS }, (_, index) => {
          const seat = view.seats.find((item) => item.seat === index);
          if (seat === undefined) {
            return (
              <Panel key={index} style={styles.emptySeat}>
                <Text style={styles.seatTitle}>{id.room.seat}</Text>
                <Text style={styles.body}>{id.room.waitingForPlayers}</Text>
              </Panel>
            );
          }
          const isSelf = seat.seat === view.viewerSeat;
          const status = !seat.connected
            ? id.room.disconnectedStatus
            : seat.ready ? id.room.readyStatus : id.room.notReadyStatus;
          return (
            <Panel key={seat.playerId} style={[styles.seatPanel, isSelf && styles.selfSeat]}>
              <View style={styles.seatRow}>
                <View style={styles.seatNameGroup}>
                  <Text style={styles.seatTitle} numberOfLines={1} accessibilityLabel={seat.name}>{seat.name}</Text>
                  <Text style={styles.body}>{id.room.seatLabel(seat.seat + 1)}</Text>
                </View>
                {isSelf && <Text style={styles.selfBadge}>{id.room.self}</Text>}
                <Text style={[styles.statusBadge, !seat.connected && styles.disconnectedBadge]}>{status}</Text>
              </View>
            </Panel>
          );
        })}
      </View>
      {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
      {viewer !== null && (
        <ActionButton
          label={viewer.ready ? id.room.cancelReady : id.room.ready}
          disabled={busy || !viewer.connected}
          onPress={() => void toggleReady()}
        />
      )}
      <ActionButton label={id.room.leave} variant="danger" disabled={busy} onPress={() => setLeaveDialogVisible(true)} />
      <ConfirmDialog
        visible={leaveDialogVisible}
        title={id.room.leaveTitle}
        body={id.room.leaveBody}
        confirmLabel={id.room.leaveConfirm}
        onCancel={() => setLeaveDialogVisible(false)}
        onConfirm={() => void leaveRoom()}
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
  codePanel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codeTextGroup: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  roomCode: {
    color: colors.ink,
    fontFamily: fontFamily.mono,
    fontSize: textSize.display,
    letterSpacing: spacing.sm,
  },
  copyButton: {
    minWidth: touch.minimum + spacing.xxl,
  },
  reconnecting: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
  countdownPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.yellowPale,
  },
  countdownBadge: {
    width: touch.minimum,
    height: touch.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
  },
  countdownNumber: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
  },
  countdownTextGroup: {
    flex: 1,
    gap: spacing.xs,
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
  segments: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    height: spacing.sm,
    borderRadius: radii.small,
    backgroundColor: colors.disabledBg,
  },
  segmentActive: {
    backgroundColor: colors.orange,
  },
  pausedPanel: {
    backgroundColor: colors.disabledBg,
  },
  seatList: {
    gap: spacing.md,
  },
  emptySeat: {
    minHeight: touch.minimum + spacing.xxl,
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderColor: colors.inkSoft,
    elevation: 0,
  },
  seatPanel: {
    minHeight: touch.minimum + spacing.xxl,
    justifyContent: 'center',
  },
  selfSeat: {
    borderColor: colors.royal,
    backgroundColor: colors.yellowPale,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  seatNameGroup: {
    flex: 1,
  },
  seatTitle: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    fontWeight: '800',
  },
  selfBadge: {
    color: colors.royalDeep,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  statusBadge: {
    maxWidth: '42%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.limeLight,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    overflow: 'hidden',
  },
  disconnectedBadge: {
    borderColor: colors.redDeep,
    backgroundColor: colors.dangerBg,
    color: colors.dangerInk,
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
});
