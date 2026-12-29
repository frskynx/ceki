import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../src/api/client';
import { ActionButton } from '../../src/components/ActionButton';
import { Panel, Screen } from '../../src/components/Screen';
import { localHistoryList } from '../../src/features/history/local-history';
import {
  fromServerHistoryItem,
  type HistoryListEntry,
} from '../../src/features/history/types';
import { id, messageForApiError } from '../../src/i18n/id';
import { historyIdentityKey } from '../../src/storage/ai-history';
import { useApp } from '../../src/state/app-context';
import { colors, elevation, fontFamily, radii, sizes, spacing, strokes, textSize } from '../../src/theme/tokens';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export default function HistoryRoute() {
  const { api, session, user, runApi, aiHistory } = useApp();
  const identity = historyIdentityKey(user);
  const [serverItems, setServerItems] = useState<HistoryListEntry[]>([]);
  const [localItems, setLocalItems] = useState<HistoryListEntry[]>([]);
  const [serverLoading, setServerLoading] = useState(session !== null);
  const [localLoaded, setLocalLoaded] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [serverError, setServerError] = useState('');
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLocalLoaded(false);
    if (aiHistory === undefined) {
      setLocalItems([]);
      setLocalLoaded(true);
      return () => { mounted = false; };
    }
    void aiHistory.read(identity)
      .then((entries) => {
        if (!mounted) return;
        setLocalItems(localHistoryList(entries));
        setLocalLoaded(true);
      })
      .catch(() => {
        if (!mounted) return;
        setLocalItems([]);
        setLocalLoaded(true);
      });
    return () => { mounted = false; };
  }, [aiHistory, identity]);

  const loadServer = useCallback(async (cursor: string | undefined, append: boolean) => {
    if (session === null) {
      setServerItems([]);
      setNextCursor(null);
      setServerLoading(false);
      setServerError('');
      return;
    }
    if (append) setLoadingMore(true);
    else setServerLoading(true);
    setServerError('');
    try {
      const page = await runApi(() => api.history(session.token, cursor));
      const mapped = page.items.map(fromServerHistoryItem);
      setServerItems((previous) => {
        if (!append) return mapped;
        const seen = new Set(previous.map((item) => item.gameId));
        return [...previous, ...mapped.filter((item) => !seen.has(item.gameId))];
      });
      setNextCursor(page.nextCursor);
    } catch (error) {
      setServerError(error instanceof ApiError ? messageForApiError(error.code) : id.history.loadFailed);
    } finally {
      setServerLoading(false);
      setLoadingMore(false);
    }
  }, [api, runApi, session]);

  useEffect(() => {
    void loadServer(undefined, false);
  }, [loadServer]);

  const combined = useMemo(() => {
    const byKey = new Map<string, HistoryListEntry>();
    for (const item of [...serverItems, ...localItems]) {
      byKey.set(`${item.source}:${item.gameId}`, item);
    }
    return [...byKey.values()].sort((left, right) => {
      const leftTime = Date.parse(left.endedAt);
      const rightTime = Date.parse(right.endedAt);
      const safeLeft = Number.isNaN(leftTime) ? 0 : leftTime;
      const safeRight = Number.isNaN(rightTime) ? 0 : rightTime;
      if (safeLeft !== safeRight) return safeRight - safeLeft;
      return left.gameId < right.gameId ? 1 : -1;
    });
  }, [localItems, serverItems]);

  const loading = serverLoading || !localLoaded;

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.history.title}</Text>
      {loading && (
        <Text accessibilityLiveRegion="polite" style={styles.status}>{id.history.loading}</Text>
      )}
      {!!serverError && (
        <Panel>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.status}>
            {id.history.serverLoadFailed}
          </Text>
          <ActionButton label={id.common.retry} onPress={() => void loadServer(undefined, false)} variant="secondary" />
        </Panel>
      )}
      {!loading && !serverError && combined.length === 0 && (
        <Panel><Text style={styles.status}>{id.history.empty}</Text></Panel>
      )}
      {combined.map((item) => {
        const sourceLabel = id.history.sourceLabel(item.source);
        const dateText = formatDate(item.endedAt);
        return (
          <Pressable
            key={`${item.source}:${item.gameId}`}
            accessibilityRole="button"
            accessibilityLabel={id.history.itemA11y(
              item.position,
              item.playerName,
              item.coPlayers,
              sourceLabel,
              dateText,
            )}
            onPress={() => router.push({
              pathname: '/history/[gameId]',
              params: { gameId: item.gameId, source: item.source },
            })}
            style={({ pressed }) => [styles.historyItem, pressed && styles.pressed]}
          >
            <View style={styles.itemHeader}>
              <Text style={styles.playerName} numberOfLines={1} accessibilityLabel={item.playerName}>
                {item.playerName}
              </Text>
              <Text style={[styles.sourcePill, item.source === 'ai_local' && styles.sourceAi]}>
                {sourceLabel}
              </Text>
            </View>
            <Text style={styles.position}>{id.history.position(item.position)}</Text>
            <Text style={styles.detail} numberOfLines={2}>{id.history.opponents(item.coPlayers)}</Text>
            <Text style={styles.date}>{dateText}</Text>
          </Pressable>
        );
      })}
      {nextCursor !== null && (
        <ActionButton
          label={id.history.loadMore}
          onPress={() => void loadServer(nextCursor, true)}
          disabled={loadingMore}
          variant="secondary"
        />
      )}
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
  historyItem: {
    minHeight: sizes.history.itemMinHeight,
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: strokes.control,
    borderColor: colors.ink,
    borderRadius: radii.historyCard,
    backgroundColor: colors.cream,
    elevation: elevation.control,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ translateY: spacing.xxs }],
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  playerName: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.section,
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
  position: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '900',
  },
  detail: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '700',
  },
  date: {
    color: colors.inkSoft,
    fontFamily: fontFamily.mono,
    fontSize: textSize.micro,
  },
});
