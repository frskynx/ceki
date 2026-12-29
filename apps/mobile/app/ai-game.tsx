import type { PlayerAction, RandomIndex } from '@ceki/engine';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ApiError, type ApiClient } from '../src/api/client';
import type { StoredSession } from '../src/auth/session-store';
import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { createSecureRandomIndex } from '../src/features/ai/random';
import {
  applyLocalAction,
  buildLocalServerView,
  createLocalAiSession,
  localPlayers,
  startNextLocalMatch,
  type LocalAiSession,
  type LocalPlayerCount,
} from '../src/features/ai/local-game';
import { GameScreen } from '../src/features/game/GameScreen';
import { MatchResultScreen } from '../src/features/result/MatchResultScreen';
import { resultModelFromState } from '../src/features/result/model';
import { historyIdentityKey } from '../src/storage/ai-history';
import { id, messageForApiError } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, fontFamily, spacing, textSize } from '../src/theme/tokens';

function parsePlayerCount(value: string | undefined): LocalPlayerCount | null {
  if (value === '3') return 3;
  if (value === '4') return 4;
  return null;
}

export default function LocalAiGameRoute() {
  const params = useLocalSearchParams<{ players?: string | string[] }>();
  const rawPlayers = Array.isArray(params.players) ? params.players[0] : params.players;
  const playerCount = parsePlayerCount(rawPlayers);
  const { session, preferences, setHaptics, aiHistory } = useApp();
  const randomIndexRef = useRef<RandomIndex | null>(null);
  if (randomIndexRef.current === null) randomIndexRef.current = createSecureRandomIndex();
  const humanName = session?.user.displayName ?? id.menu.guest;
  const createSession = useCallback((): LocalAiSession | null => {
    if (playerCount === null || randomIndexRef.current === null) return null;
    const players = localPlayers(playerCount, humanName, (seat) => id.ai.botName(seat));
    const result = createLocalAiSession(players, randomIndexRef.current, new Date().toISOString());
    return result.ok ? result.value : null;
  }, [humanName, playerCount]);
  const [game, setGame] = useState<LocalAiSession | null>(() => createSession());
  const [errorMessage, setErrorMessage] = useState('');
  const gameRef = useRef<LocalAiSession | null>(game);
  gameRef.current = game;
  const savedGameIdRef = useRef<string | null>(null);
  const identity = historyIdentityKey(session?.user ?? null);

  useEffect(() => {
    if (game === null || game.state.status !== 'finished' || game.state.winnerSeat === null) return;
    if (aiHistory === undefined || savedGameIdRef.current === game.record.gameId) return;
    savedGameIdRef.current = game.record.gameId;
    void aiHistory.save(identity, game.record, new Date().toISOString()).catch(() => {
      setErrorMessage(id.errors.generic);
    });
  }, [aiHistory, game, identity]);

  const localApi = useMemo(() => ({
    async gameAction(_token: string, action: PlayerAction): Promise<void> {
      const current = gameRef.current;
      if (current === null || randomIndexRef.current === null) throw new ApiError('game_not_active');
      const result = applyLocalAction(current, 0, action, randomIndexRef.current, new Date().toISOString());
      if (!result.ok) throw new ApiError(result.error);
      gameRef.current = result.value;
      setGame(result.value);
    },
    async takeover(): Promise<void> {
      throw new ApiError('takeover_not_available');
    },
  }) as unknown as ApiClient, []);

  const runApi = useCallback(async <T,>(operation: () => Promise<T>): Promise<T> => operation(), []);

  const user = session?.user ?? {
    id: 'local-guest',
    kind: 'guest' as const,
    guestId: null,
    displayName: id.menu.guest,
    email: null,
    avatarUrl: null,
  };
  const localSession: StoredSession = session ?? { token: 'local', user };

  const startNextMatch = () => {
    const current = gameRef.current;
    if (current === null || randomIndexRef.current === null) return;
    const result = startNextLocalMatch(current, 0, randomIndexRef.current, new Date().toISOString());
    if (!result.ok) {
      setErrorMessage(messageForApiError(result.error));
      return;
    }
    setErrorMessage('');
    gameRef.current = result.value;
    setGame(result.value);
  };

  const restart = () => {
    const next = createSession();
    if (next === null) {
      setErrorMessage(id.errors.generic);
      return;
    }
    setErrorMessage('');
    gameRef.current = next;
    setGame(next);
  };

  const exitToMenu = () => router.replace('/menu');

  if (playerCount === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.ai.invalidSetup}</Text>
          <ActionButton label={id.game.returnMenu} onPress={exitToMenu} />
        </Panel>
      </Screen>
    );
  }

  if (game === null) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.ai.loading}</Text>
          {!!errorMessage && <Text style={styles.body}>{errorMessage}</Text>}
          <ActionButton label={id.game.returnMenu} onPress={exitToMenu} />
        </Panel>
      </Screen>
    );
  }

  if (game.state.status === 'finished' || game.state.currentMatch?.status === 'ended') {
    const model = resultModelFromState(game.state, 0);
    if (model === null) {
      return (
        <Screen>
          <Panel>
            <Text accessibilityRole="header" style={styles.title}>{id.ai.matchEnded}</Text>
            {!!errorMessage && <Text style={styles.body}>{errorMessage}</Text>}
            <ActionButton label={id.game.returnMenu} onPress={exitToMenu} />
          </Panel>
        </Screen>
      );
    }
    return (
      <MatchResultScreen
        model={model}
        testID="local-result"
        primaryAction={{
          label: model.finished ? id.result.playAgain : id.result.readyNext,
          onPress: model.finished ? restart : startNextMatch,
        }}
        onExit={exitToMenu}
        exitLabel={id.result.returnMenu}
        exitVariant="secondary"
        exitTitle={id.result.exitLocalTitle}
        exitBody={id.ai.exitBody}
        errorMessage={errorMessage}
      />
    );
  }

  return (
    <GameScreen
      view={buildLocalServerView(game, 0, new Date().toISOString())}
      receivedAt={Date.now()}
      streamConnected
      session={localSession}
      api={localApi}
      runApi={runApi}
      preferences={preferences}
      setHaptics={setHaptics}
      onExitToMenu={exitToMenu}
      localMode
      exitBody={id.ai.exitBody}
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
