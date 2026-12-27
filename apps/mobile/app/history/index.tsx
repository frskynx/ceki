import type { HistoryItem } from '@ceki/shared';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ApiError } from '../../src/api/client';
import { ActionButton } from '../../src/components/ActionButton';
import { Panel, Screen } from '../../src/components/Screen';
import { id, messageForApiError } from '../../src/i18n/id';
import { useApp } from '../../src/state/app-context';
import { colors, fontFamily, radii, spacing, strokes, textSize } from '../../src/theme/tokens';

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export default function HistoryRoute() {
  const { api, session, runApi } = useApp();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadHistory = useCallback(async () => {
    if (session === null) {
      setItems([]);
      setErrorMessage(id.errors.unauthorized);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      const page = await runApi(() => api.history(session.token));
      setItems(page.items);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? messageForApiError(error.code) : id.history.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [api, runApi, session]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  return (
    <Screen>
      <Text accessibilityRole="header" style={styles.title}>{id.history.title}</Text>
      {loading && <Text accessibilityLiveRegion="polite" style={styles.status}>{id.history.loading}</Text>}
      {!loading && !!errorMessage && (
        <Panel>
          <Text accessibilityRole="alert" style={styles.status}>{errorMessage}</Text>
          <ActionButton label={id.common.retry} onPress={() => void loadHistory()} variant="secondary" />
        </Panel>
      )}
      {!loading && !errorMessage && items.length === 0 && (
        <Panel><Text style={styles.status}>{id.history.empty}</Text></Panel>
      )}
      {!loading && !errorMessage && items.map((item) => (
        <Panel key={item.gameId} style={styles.historyItem}>
          <Text style={styles.playerName} numberOfLines={1} accessibilityLabel={item.playerName}>{item.playerName}</Text>
          <Text style={styles.detail}>{id.history.position(item.position)}</Text>
          <Text style={styles.detail}>{id.history.opponents(item.coPlayers)}</Text>
          <Text style={styles.date}>{formatDate(item.endedAt)}</Text>
        </Panel>
      ))}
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
    gap: spacing.sm,
    borderRadius: radii.button,
    borderWidth: strokes.control,
  },
  playerName: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.body,
  },
  detail: {
    color: colors.ink,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '700',
  },
  date: {
    color: colors.inkSoft,
    fontFamily: fontFamily.mono,
    fontSize: textSize.caption,
  },
});
