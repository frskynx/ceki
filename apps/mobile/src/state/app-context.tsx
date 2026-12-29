import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import type { UserView } from '@ceki/shared';

import { ApiError, createApiClient } from '../api/client';
import { createSessionStore, type StoredSession } from '../auth/session-store';
import { logoutAndRestoreGuest, resolveStoredSession } from '../auth/session-lifecycle';
import { API_BASE_URL } from '../config';
import { createAiHistoryStore, type AiHistoryStore } from '../storage/ai-history';
import { createPreferencesStore, type DevicePreferences } from '../storage/preferences';

const api = createApiClient(API_BASE_URL);
const sessionStore = createSessionStore({
  getItemAsync: (key) => SecureStore.getItemAsync(key),
  setItemAsync: (key, value) => SecureStore.setItemAsync(key, value),
  deleteItemAsync: (key) => SecureStore.deleteItemAsync(key),
});
const preferencesStore = createPreferencesStore(AsyncStorage);
const aiHistoryStore = createAiHistoryStore(AsyncStorage);

interface AppContextValue {
  api: typeof api;
  aiHistory: AiHistoryStore;
  session: StoredSession | null;
  user: UserView | null;
  initialized: boolean;
  connected: boolean;
  lastError: ApiError | null;
  preferences: DevicePreferences;
  retryConnection(): Promise<void>;
  runApi<T>(operation: () => Promise<T>): Promise<T>;
  loginGoogle(idToken: string): Promise<void>;
  logout(): Promise<void>;
  updateDisplayName(displayName: string): Promise<void>;
  setHaptics(enabled: boolean): Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError('network');
}

function isInvalidSession(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'unauthorized' || error.code === 'session_expired');
}

export function AppProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [connected, setConnected] = useState(false);
  const [lastError, setLastError] = useState<ApiError | null>(null);
  const [preferences, setPreferences] = useState<DevicePreferences>({ haptics: true });
  const bootstrapTask = useRef<Promise<void> | null>(null);

  const bootstrapInternal = useCallback(async () => {
    setInitialized(false);
    setLastError(null);
    try {
      setPreferences(await preferencesStore.read());
    } catch {
      setPreferences({ haptics: true });
    }

    try {
      const result = await resolveStoredSession(api, sessionStore);
      setSession(result.session);
      setConnected(result.connected);
      setLastError(result.error);
    } catch (error) {
      setSession(null);
      setConnected(false);
      setLastError(toApiError(error));
    }
    setInitialized(true);
  }, []);

  const retryConnection = useCallback((): Promise<void> => {
    if (bootstrapTask.current !== null) return bootstrapTask.current;
    const task = bootstrapInternal().finally(() => {
      bootstrapTask.current = null;
    });
    bootstrapTask.current = task;
    return task;
  }, [bootstrapInternal]);

  useEffect(() => {
    void retryConnection();
  }, [retryConnection]);

  const runApi = useCallback(async <T,>(operation: () => Promise<T>): Promise<T> => {
    try {
      const result = await operation();
      setConnected(true);
      setLastError(null);
      return result;
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.code === 'network') setConnected(false);
      if (isInvalidSession(error)) void retryConnection();
      setLastError(apiError);
      throw apiError;
    }
  }, [retryConnection]);

  const loginGoogle = useCallback(async (idToken: string): Promise<void> => {
    const nextSession = await runApi(() => api.loginGoogle(idToken));
    await sessionStore.write(nextSession);
    setSession(nextSession);
  }, [runApi]);

  const logout = useCallback(async (): Promise<void> => {
    const result = await logoutAndRestoreGuest(session, api, sessionStore);
    setSession(result.session);
    setConnected(result.connected);
    setLastError(result.error);
  }, [session]);

  const updateDisplayName = useCallback(async (displayName: string): Promise<void> => {
    if (session === null) throw new ApiError('unauthorized');
    const user = await runApi(() => api.updateName(session.token, displayName));
    const updated = { ...session, user };
    await sessionStore.write(updated);
    if (user.kind === 'guest') await sessionStore.writeGuest(updated);
    setSession(updated);
  }, [runApi, session]);

  const setHaptics = useCallback(async (enabled: boolean): Promise<void> => {
    const nextPreferences = { haptics: enabled };
    await preferencesStore.write(nextPreferences);
    setPreferences(nextPreferences);
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    api,
    aiHistory: aiHistoryStore,
    session,
    user: session?.user ?? null,
    initialized,
    connected,
    lastError,
    preferences,
    retryConnection,
    runApi,
    loginGoogle,
    logout,
    updateDisplayName,
    setHaptics,
  }), [connected, initialized, lastError, loginGoogle, logout, preferences, retryConnection, runApi, session, setHaptics, updateDisplayName]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (value === null) throw new Error('useApp must be used within AppProvider.');
  return value;
}
