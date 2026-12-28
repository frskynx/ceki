import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type EventSource from 'react-native-sse';

import type { ApiClient } from '../api/client';
import { decodeServerView } from '../api/server-view';
import type { ServerView } from '@ceki/shared';
import { motion } from '../theme/tokens';

export interface ServerViewSnapshot {
  view: ServerView;
  receivedAt: number;
}

export interface ServerViewStreamState {
  snapshot: ServerViewSnapshot | null;
  streamConnected: boolean;
}

export function useServerViewStream(
  token: string | null,
  api: ApiClient,
  retryConnection: () => void | Promise<void>,
): ServerViewStreamState {
  const [snapshot, setSnapshot] = useState<ServerViewSnapshot | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);

  useEffect(() => {
    if (token === null) {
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
        source = api.events(token);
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
        const decoded = decodeServerView(value);
        if (decoded === null) return;
        const now = Date.now();
        setSnapshot({ view: decoded, receivedAt: now });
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
        if (current !== source) return;
        setStreamConnected(false);
        scheduleReconnect();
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
  }, [api, retryConnection, token]);

  return { snapshot, streamConnected };
}
