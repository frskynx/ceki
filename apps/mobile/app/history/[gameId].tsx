import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../src/api/client';
import { ActionButton } from '../../src/components/ActionButton';
import { Panel, Screen } from '../../src/components/Screen';
import { localHistoryDetail } from '../../src/features/history/local-history';
import {
  fromServerHistoryGame,
  type HistoryDetail,
  type HistorySource,
} from '../../src/features/history/types';
import { id, messageForApiError } from '../../src/i18n/id';
import { historyIdentityKey } from '../../src/storage/ai-history';
import { useApp } from '../../src/state/app-context';
import { colors, fontFamily, radii, sizes, spacing, strokes, textSize, touch } from '../../src/theme/tokens';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default function HistoryDetailRoute() {
  const params = useLocalSearchParams<{ gameId?: string | string[]; source?: string | string[] }>();
  const gameId = firstParam(params.gameId);
  const sourceParam = firstParam(params.source);
  const source: HistorySource = sourceParam === 'ai_local' ? 'ai_local' : 'custom_room';
  const { api, session, user, runApi, aiHistory } = useApp();
  const identity = historyIdentityKey(user);
  const [detail, setDetail] = useState<HistoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadDetail = useCallback(async () => {
    if (gameId === null) {
      setDetail(null);
      setErrorMessage(id.history.notFound);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMessage('');
    if (source === 'ai_local') {
      try {
        const entries = aiHistory === undefined ? [] : await aiHistory.read(identity);
        const entry = entries.find((candidate) => candidate.record.gameId === gameId) ?? null;
        const derived = entry === null ? null : localHistoryDetail(entry);
        if (derived === null) {
          setDetail(null);
          setErrorMessage(id.history.notFound);
        } else {
          setDetail(derived);
        }
      } catch {
        setDetail(null);
        setErrorMessage(id.history.detailLoadFailed);
      } finally {
        setLoading(false);
      }
      return;
    }
    if (session === null) {
      setDetail(null);
      setErrorMessage(id.errors.unauthorized);
      setLoading(false);
      return;
    }
    try {
      const game = await runApi(() => api.historyDetail(session.token, gameId));
      setDetail(fromServerHistoryGame(game));
    } catch (error) {
      setDetail(null);
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.history.detailLoadFailed);
    } finally {
      setLoading(false);
    }
  }, [aiHistory, api, gameId, identity, runApi, session, source]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const players = useMemo(
    () => (detail === null ? [] : [...detail.players].sort((left, right) => left.seat - right.seat)),
    [detail],
  );
  const matches = useMemo(
    () => (detail === null ? [] : [...detail.matches].sort((left, right) => left.matchIndex - right.matchIndex)),
    [detail],
  );

  if (loading) {
    return (
      <Screen>
        <Text accessibilityRole="header" style={styles.title}>{id.history.detailTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={styles.status}>{id.history.detailLoading}</Text>
        <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
      </Screen>
    );
  }

  if (detail === null || errorMessage !== '') {
    return (
      <Screen>
        <Text accessibilityRole="header" style={styles.title}>{id.history.detailTitle}</Text>
        <Panel>
          <Text accessibilityRole="alert" style={styles.status}>{errorMessage}</Text>
          <ActionButton label={id.common.retry} onPress={() => void loadDetail()} variant="secondary" />
          <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
        </Panel>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.history.detailTitle}</Text>
      <Panel>
        <View style={styles.metaRow}>
          <Text style={[styles.sourcePill, detail.source === 'ai_local' && styles.sourceAi]}>
            {id.history.sourceLabel(detail.source)}
          </Text>
          <Text style={styles.date}>{formatDate(detail.endedAt)}</Text>
        </View>
        <Text style={styles.winner}>{id.history.winner(detail.winnerName)}</Text>
        <Text style={styles.position}>{id.history.yourPosition(detail.position)}</Text>
      </Panel>

      <View style={styles.tableCard} testID="history-detail-table">
        <View style={styles.row}>
          <Text style={[styles.headerCell, styles.matchCell]} numberOfLines={1}>{id.history.matchColumn}</Text>
          {players.map((player) => (
            <Text key={player.seat} style={[styles.headerCell, styles.playerCell]} numberOfLines={2}>
              {player.name}
            </Text>
          ))}
        </View>
        {matches.map((match) => (
          <View key={match.matchIndex} style={styles.row}>
            <Text style={[styles.matchCell, styles.rowMatch]}>{id.history.matchNumber(match.matchIndex)}</Text>
            {players.map((player) => {
              const score = match.scores.find((entry) => entry.seat === player.seat);
              const value = score?.total ?? 0;
              const text = id.common.signedNumber(value);
              return (
                <Text
                  key={player.seat}
                  accessibilityLabel={id.history.cellA11y(match.matchIndex, player.name, text)}
                  style={[styles.scoreCell, styles.playerCell, value < 0 && styles.negative]}
                >
                  {text}
                </Text>
              );
            })}
          </View>
        ))}
      </View>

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
  status: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    fontWeight: '700',
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sourcePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderWidth: strokes.thin,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    backgroundColor: colors.yellowLight,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
    overflow: 'hidden',
  },
  sourceAi: {
    backgroundColor: colors.limeLight,
  },
  date: {
    color: colors.inkSoft,
    fontFamily: fontFamily.mono,
    fontSize: textSize.micro,
  },
  winner: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
  },
  position: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
  },
  tableCard: {
    padding: spacing.sm,
    gap: spacing.xs,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.scoreTable,
    backgroundColor: colors.resultCard,
  },
  row: {
    minHeight: touch.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.small,
    backgroundColor: colors.creamDeep,
  },
  headerCell: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.micro,
    fontWeight: '900',
    textAlign: 'center',
  },
  matchCell: {
    width: sizes.history.matchColumnWidth,
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  rowMatch: {
    fontFamily: fontFamily.display,
  },
  playerCell: {
    flex: 1,
    textAlign: 'center',
  },
  scoreCell: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.historyScore,
    textAlign: 'center',
  },
  negative: {
    color: colors.dangerInk,
  },
});
