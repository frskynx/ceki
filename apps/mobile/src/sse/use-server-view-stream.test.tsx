import { act, renderHook } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { AppState } from 'react-native';
import type EventSource from 'react-native-sse';

import type { ApiClient } from '../api/client';
import { useServerViewStream } from './use-server-view-stream';

const mockSources: MockSource[] = [];

class MockSource {
  readonly listeners = new Map<string, ((event: Record<string, unknown>) => void)[]>();

  constructor() {
    mockSources.push(this);
  }

  addEventListener(type: string, listener: (event: Record<string, unknown>) => void): void {
    const existing = this.listeners.get(type) ?? [];
    existing.push(listener);
    this.listeners.set(type, existing);
  }

  close(): void {}

  emit(type: string, event: Record<string, unknown> = { type }): void {
    for (const listener of [...(this.listeners.get(type) ?? [])]) listener(event);
  }
}

jest.mock('react-native-sse', () => ({
  __esModule: true,
  default: MockSource,
}));

const idleView = {
  phase: 'idle',
  roomCode: null,
  viewerSeat: null,
  seats: [],
  countdownEndsAt: null,
  turnDeadlineAt: null,
  serverTime: '2026-12-28T00:00:00.000Z',
  game: null,
};

function stateEvent(view: object): Record<string, unknown> {
  return { type: 'state', data: JSON.stringify(view) };
}

function mockAppState(): (state: 'active' | 'background') => void {
  let listener: ((state: string) => void) | null = null;
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((
    _type: string,
    handler: (state: string) => void,
  ) => {
    listener = handler;
    return { remove: () => undefined };
  }) as unknown as typeof AppState.addEventListener);
  return (state) => listener?.(state);
}

beforeEach(() => {
  mockSources.length = 0;
  jest.useFakeTimers();
  jest.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('useServerViewStream', () => {
  it('reconnects after a server close and restores the snapshot', () => {
    const emitAppState = mockAppState();
    const events = jest.fn(() => new MockSource() as unknown as EventSource<'state'>);
    const api = { events } as unknown as ApiClient;
    const retryConnection = jest.fn(async () => undefined);
    const { result } = renderHook(() => useServerViewStream('token', api, retryConnection));
    act(() => emitAppState('active'));

    expect(events).toHaveBeenCalledTimes(1);
    const first = mockSources[0]!;
    act(() => first.emit('state', stateEvent(idleView)));
    expect(result.current.streamConnected).toBe(true);
    expect(result.current.snapshot?.view.phase).toBe('idle');

    act(() => first.emit('close'));
    expect(result.current.streamConnected).toBe(false);

    act(() => {
      jest.advanceTimersByTime(6_000);
    });
    expect(events).toHaveBeenCalledTimes(2);
    const second = mockSources[1]!;
    act(() => second.emit('state', stateEvent({ ...idleView, phase: 'playing', roomCode: '7K2P', viewerSeat: 0 })));
    expect(result.current.streamConnected).toBe(true);
    expect(result.current.snapshot?.view.phase).toBe('playing');
  });

  it('asks the app to refresh the session on 401 and schedules a reconnect', () => {
    const emitAppState = mockAppState();
    const events = jest.fn(() => new MockSource() as unknown as EventSource<'state'>);
    const api = { events } as unknown as ApiClient;
    const retryConnection = jest.fn(async () => undefined);
    const { result } = renderHook(() => useServerViewStream('token', api, retryConnection));
    act(() => emitAppState('active'));

    act(() => mockSources[0]!.emit('error', { type: 'error', xhrStatus: 401 }));
    expect(retryConnection).toHaveBeenCalledTimes(1);
    expect(result.current.streamConnected).toBe(false);

    act(() => {
      jest.advanceTimersByTime(6_000);
    });
    expect(events).toHaveBeenCalledTimes(2);
  });
});
