import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthSession } from './auth.js';
import type { Runtime, SseConnection } from './runtime.js';
import { activeConnectionCount, getSeatForSession, isConnected } from './runtime.js';
import { SSE_CONNECTION_LIMIT, SSE_HEARTBEAT_MS } from './server-constants.js';
import { buildServerView } from './views.js';

export class SseManager {
  private revision = 0;
  private onPresenceChange: ((roomCode: string) => void | Promise<void>) | null = null;
  private readonly runtime: Runtime;

  constructor(runtime: Runtime) {
    this.runtime = runtime;
  }

  setPresenceChangeHandler(handler: (roomCode: string) => void | Promise<void>): void {
    this.onPresenceChange = handler;
  }

  async open(request: FastifyRequest, reply: FastifyReply, session: AuthSession): Promise<void> {
    const membership = getSeatForSession(this.runtime, session.tokenHash);
    if (membership !== null && activeConnectionCount(this.runtime, membership.roomCode) >= SSE_CONNECTION_LIMIT) {
      reply.code(429).send({ error: { code: 'rate_limited' } });
      return;
    }

    reply.hijack();
    const response = reply.raw;
    response.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    });
    response.flushHeaders();

    const connection: SseConnection = {
      tokenHash: session.tokenHash,
      userId: session.user.id,
      response,
      heartbeat: this.runtime.clock.repeat(() => {
        if (!connection.closed && !response.write(': ping\n\n')) this.close(connection);
      }, SSE_HEARTBEAT_MS),
      closed: false,
    };
    const existing = this.runtime.connections.get(session.tokenHash) ?? new Set<SseConnection>();
    existing.add(connection);
    this.runtime.connections.set(session.tokenHash, existing);
    response.on('close', () => this.remove(connection, membership?.roomCode ?? null));

    if (membership !== null) await this.onPresenceChange?.(membership.roomCode);
    this.send(connection);
    this.broadcastAll();
    void request;
  }

  broadcastAll(): void {
    for (const connections of this.runtime.connections.values()) {
      for (const connection of connections) this.send(connection);
    }
  }

  closeSession(tokenHash: string): void {
    const connections = this.runtime.connections.get(tokenHash);
    if (connections === undefined) return;
    for (const connection of connections) this.close(connection);
  }

  shutdown(): void {
    for (const connections of this.runtime.connections.values()) {
      for (const connection of connections) this.close(connection);
    }
    this.runtime.connections.clear();
  }

  private send(connection: SseConnection): void {
    if (connection.closed || connection.response.destroyed) return;
    try {
      const view = buildServerView(this.runtime, connection.tokenHash);
      const frame = `id: ${++this.revision}\nevent: state\ndata: ${JSON.stringify(view)}\n\n`;
      if (!connection.response.write(frame)) this.close(connection);
    } catch (error) {
      this.runtime.app.log.error({ err: error }, 'Failed to serialize an SSE room view');
      this.close(connection);
    }
  }

  private close(connection: SseConnection): void {
    if (connection.closed) return;
    connection.closed = true;
    connection.heartbeat.cancel();
    connection.response.end();
  }

  private remove(connection: SseConnection, roomCode: string | null): void {
    if (!connection.closed) {
      connection.closed = true;
      connection.heartbeat.cancel();
    }
    const connections = this.runtime.connections.get(connection.tokenHash);
    connections?.delete(connection);
    if (connections?.size === 0) this.runtime.connections.delete(connection.tokenHash);
    if (roomCode !== null && !isConnected(this.runtime, connection.tokenHash)) {
      void Promise.resolve(this.onPresenceChange?.(roomCode)).catch((error: unknown) => {
        this.runtime.app.log.error({ err: error }, 'Failed to reconcile lobby after SSE disconnect');
      });
    }
  }
}
