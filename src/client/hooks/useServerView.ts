import { useEffect, useState } from 'react';
import type { ServerView } from '../../shared/types.js';

export type ServerConnection = 'connecting' | 'connected' | 'reconnecting';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseServerView(data: string): ServerView | null {
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (!isRecord(value) || !Array.isArray(value.players) || !isRecord(value.viewer)) return null;
  if (value.phase === 'lobby' && typeof value.viewer.isHost === 'boolean') return value as unknown as ServerView;
  if (value.phase === 'in_game' && typeof value.viewer.isHost === 'boolean') return value as unknown as ServerView;
  return null;
}

export function useServerView(): { view: ServerView | null; connection: ServerConnection } {
  const [view, setView] = useState<ServerView | null>(null);
  const [connection, setConnection] = useState<ServerConnection>('connecting');

  useEffect(() => {
    const events = new EventSource('/api/events', { withCredentials: true });
    events.onopen = () => setConnection('connected');
    events.onmessage = (event) => {
      const nextView = parseServerView(event.data);
      if (nextView !== null) setView(nextView);
    };
    events.onerror = () => setConnection('reconnecting');
    return () => events.close();
  }, []);

  return { view, connection };
}
