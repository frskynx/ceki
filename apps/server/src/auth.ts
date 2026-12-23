import { createHash, createPublicKey, randomBytes, randomUUID, timingSafeEqual, verify, type JsonWebKey } from 'node:crypto';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { UserView } from '@ceki/shared';
import type { Clock } from './clock.js';
import { normalizeName, nameKey } from './names.js';
import { SESSION_TTL_MS, GOOGLE_JWKS_TTL_MS } from './server-constants.js';

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_ISSUERS = new Set(['https://accounts.google.com', 'accounts.google.com']);

export interface AuthSession {
  tokenHash: string;
  user: UserView;
}

export interface AuthOptions {
  db: DatabaseSync;
  clock: Clock;
  googleClientId?: string;
  googleJwks?: readonly JsonWebKey[];
  fetcher?: typeof fetch;
}

interface GoogleClaims {
  sub: string;
  aud: string | string[];
  iss: string;
  exp: number;
  iat?: number;
  nbf?: number;
  azp?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rowText(row: Record<string, SQLOutputValue>, key: string): string {
  const value = row[key];
  if (typeof value !== 'string') throw new Error(`Database field ${key} is not text.`);
  return value;
}

function rowNullableText(row: Record<string, SQLOutputValue>, key: string): string | null {
  const value = row[key];
  if (value === null) return null;
  if (typeof value !== 'string') throw new Error(`Database field ${key} is not nullable text.`);
  return value;
}

function publicUser(row: Record<string, SQLOutputValue>): UserView {
  const kind = rowText(row, 'kind');
  if (kind !== 'google' && kind !== 'guest') throw new Error('User kind is invalid.');
  return {
    id: rowText(row, 'id'),
    kind,
    guestId: rowNullableText(row, 'guest_id'),
    displayName: rowText(row, 'display_name'),
    email: rowNullableText(row, 'email'),
    avatarUrl: rowNullableText(row, 'avatar_url'),
  };
}

function decodeJson(segment: string): unknown {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as unknown;
}

function validClaims(value: unknown): value is GoogleClaims {
  if (!isObject(value)) return false;
  return typeof value.sub === 'string' && value.sub.length > 0 &&
    (typeof value.aud === 'string' || Array.isArray(value.aud) && value.aud.every((item) => typeof item === 'string')) &&
    typeof value.iss === 'string' && typeof value.exp === 'number' && Number.isFinite(value.exp) &&
    (value.iat === undefined || typeof value.iat === 'number' && Number.isFinite(value.iat)) &&
    (value.nbf === undefined || typeof value.nbf === 'number' && Number.isFinite(value.nbf)) &&
    (value.azp === undefined || typeof value.azp === 'string') &&
    (value.email === undefined || typeof value.email === 'string') &&
    (value.email_verified === undefined || typeof value.email_verified === 'boolean') &&
    (value.name === undefined || typeof value.name === 'string') &&
    (value.picture === undefined || typeof value.picture === 'string');
}

function validJwk(value: unknown): value is JsonWebKey & { kid: string } {
  return isObject(value) && value.kty === 'RSA' && typeof value.kid === 'string' && value.kid.length > 0 &&
    typeof value.n === 'string' && typeof value.e === 'string';
}

function cacheMaxAge(header: string | null): number {
  const match = /(?:^|,)\s*max-age=(\d+)/i.exec(header ?? '');
  if (!match?.[1]) return GOOGLE_JWKS_TTL_MS;
  const seconds = Number(match[1]);
  if (!Number.isSafeInteger(seconds) || seconds < 1) return GOOGLE_JWKS_TTL_MS;
  return Math.min(seconds * 1000, GOOGLE_JWKS_TTL_MS);
}

export class AuthService {
  private readonly db: DatabaseSync;
  private readonly clock: Clock;
  private readonly googleClientId: string | undefined;
  private readonly fixedJwks: readonly JsonWebKey[] | undefined;
  private readonly fetcher: typeof fetch;
  private jwksCache: { keys: readonly JsonWebKey[]; expiresAt: number } | null = null;

  constructor(options: AuthOptions) {
    this.db = options.db;
    this.clock = options.clock;
    this.googleClientId = options.googleClientId;
    this.fixedJwks = options.googleJwks;
    this.fetcher = options.fetcher ?? fetch;
  }

  async loginGoogle(idToken: unknown): Promise<{ token: string; user: UserView }> {
    if (typeof idToken !== 'string' || !this.googleClientId) throw new AuthError('google_auth_failed');
    const claims = await this.verifyGoogleToken(idToken);
    const now = new Date(this.clock.now()).toISOString();
    const email = claims.email_verified === true ? claims.email ?? null : null;
    const avatarUrl = claims.picture ?? null;
    const existing = this.db.prepare('SELECT * FROM users WHERE google_sub = ?').get(claims.sub);
    let user: UserView;

    if (existing !== undefined) {
      this.db.prepare('UPDATE users SET email = ?, avatar_url = ?, updated_at = ? WHERE id = ?')
        .run(email, avatarUrl, now, rowText(existing, 'id'));
      const updated = this.db.prepare('SELECT * FROM users WHERE id = ?').get(rowText(existing, 'id'));
      if (updated === undefined) throw new Error('Google user disappeared during update.');
      user = publicUser(updated);
    } else {
      const fallbackName = `Pemain-${claims.sub.slice(0, 8)}`;
      const candidate = normalizeName(claims.name);
      const displayName = candidate.ok ? candidate.value : fallbackName;
      const userId = randomUUID();
      this.db.prepare(`
        INSERT INTO users(id,kind,google_sub,guest_id,display_name,email,avatar_url,created_at,updated_at)
        VALUES(?, 'google', ?, NULL, ?, ?, ?, ?, ?)
      `).run(userId, claims.sub, displayName, email, avatarUrl, now, now);
      const created = this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      if (created === undefined) throw new Error('Google user was not created.');
      user = publicUser(created);
    }

    return { token: this.createSession(user.id), user };
  }

  createGuest(nameInput: unknown): { token: string; user: UserView } {
    const name = nameInput === undefined ? { ok: true as const, value: 'Tamu' } : normalizeName(nameInput);
    if (!name.ok) throw new AuthError('invalid_name');
    const userId = randomUUID();
    const guestId = randomBytes(16).toString('hex');
    const now = new Date(this.clock.now()).toISOString();
    this.db.prepare(`
      INSERT INTO users(id,kind,google_sub,guest_id,display_name,email,avatar_url,created_at,updated_at)
      VALUES(?, 'guest', NULL, ?, ?, NULL, NULL, ?, ?)
    `).run(userId, guestId, name.value, now, now);
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (row === undefined) throw new Error('Guest user was not created.');
    const user = publicUser(row);
    return { token: this.createSession(userId), user };
  }

  authenticate(authorization: string | undefined): AuthSession {
    const match = /^Bearer ([A-Za-z0-9_-]{40,})$/.exec(authorization ?? '');
    if (!match?.[1]) throw new AuthError('unauthorized');
    const tokenHash = hashToken(match[1]);
    const session = this.db.prepare(`
      SELECT s.token_hash, s.user_id, s.expires_at, s.revoked_at, u.*
      FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?
    `).get(tokenHash);
    if (session === undefined) throw new AuthError('unauthorized');
    const storedHash = Buffer.from(rowText(session, 'token_hash'), 'hex');
    const suppliedHash = Buffer.from(tokenHash, 'hex');
    if (storedHash.length !== suppliedHash.length || !timingSafeEqual(storedHash, suppliedHash)) {
      throw new AuthError('unauthorized');
    }
    if (rowNullableText(session, 'revoked_at') !== null) throw new AuthError('unauthorized');
    const expiresAt = Date.parse(rowText(session, 'expires_at'));
    if (!Number.isFinite(expiresAt) || expiresAt <= this.clock.now()) throw new AuthError('session_expired');
    this.db.prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?')
      .run(new Date(this.clock.now()).toISOString(), tokenHash);
    return { tokenHash, user: publicUser(session) };
  }

  logout(tokenHash: string): void {
    this.db.prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
      .run(new Date(this.clock.now()).toISOString(), tokenHash);
  }

  updateDisplayName(userId: string, input: unknown): UserView {
    const result = normalizeName(input);
    if (!result.ok) throw new AuthError('invalid_name');
    const others = this.db.prepare('SELECT display_name FROM users WHERE id <> ?').all(userId);
    if (others.some((row) => nameKey(rowText(row, 'display_name')) === nameKey(result.value))) {
      throw new AuthError('name_taken');
    }
    const now = new Date(this.clock.now()).toISOString();
    this.db.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?').run(result.value, now, userId);
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (row === undefined) throw new AuthError('unauthorized');
    return publicUser(row);
  }

  private createSession(userId: string): string {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = hashToken(token);
    const now = this.clock.now();
    this.db.prepare(`
      INSERT INTO sessions(token_hash,user_id,created_at,expires_at,last_seen_at,revoked_at)
      VALUES(?,?,?,?,?,NULL)
    `).run(
      tokenHash,
      userId,
      new Date(now).toISOString(),
      new Date(now + SESSION_TTL_MS).toISOString(),
      new Date(now).toISOString(),
    );
    return token;
  }

  private async verifyGoogleToken(token: string): Promise<GoogleClaims> {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) throw new AuthError('google_auth_failed');
    let header: unknown;
    let claimsValue: unknown;
    try {
      header = decodeJson(parts[0]);
      claimsValue = decodeJson(parts[1]);
    } catch {
      throw new AuthError('google_auth_failed');
    }
    if (!isObject(header) || header.alg !== 'RS256' || typeof header.kid !== 'string' || !validClaims(claimsValue)) {
      throw new AuthError('google_auth_failed');
    }

    const keys = await this.googleKeys();
    const jwk = keys.find((key) => validJwk(key) && key.kid === header.kid && (key.alg === undefined || key.alg === 'RS256'));
    if (!jwk || !validJwk(jwk)) throw new AuthError('google_auth_failed');
    const signedData = Buffer.from(`${parts[0]}.${parts[1]}`);
    let signature: Buffer;
    try {
      signature = Buffer.from(parts[2], 'base64url');
      if (!verify('RSA-SHA256', signedData, createPublicKey({ key: jwk, format: 'jwk' }), signature)) {
        throw new AuthError('google_auth_failed');
      }
    } catch {
      throw new AuthError('google_auth_failed');
    }

    const nowSeconds = Math.floor(this.clock.now() / 1000);
    const audience = claimsValue.aud;
    const audienceMatches = typeof audience === 'string'
      ? audience === this.googleClientId
      : audience.includes(this.googleClientId!);
    const authorizedPartyMatches = !Array.isArray(audience) || audience.length <= 1 || claimsValue.azp === this.googleClientId;
    if (
      !GOOGLE_ISSUERS.has(claimsValue.iss) || !audienceMatches || !authorizedPartyMatches ||
      claimsValue.exp <= nowSeconds || claimsValue.exp > nowSeconds + 24 * 60 * 60 ||
      claimsValue.iat !== undefined && claimsValue.iat > nowSeconds + 300 ||
      claimsValue.nbf !== undefined && claimsValue.nbf > nowSeconds + 300
    ) throw new AuthError('google_auth_failed');

    return claimsValue;
  }

  private async googleKeys(): Promise<readonly JsonWebKey[]> {
    if (this.fixedJwks !== undefined) return this.fixedJwks;
    const cached = this.jwksCache;
    if (cached !== null && cached.expiresAt > this.clock.now()) return cached.keys;
    try {
      const response = await this.fetcher(GOOGLE_JWKS_URL, { method: 'GET', headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error('Google JWKS request failed.');
      const payload: unknown = await response.json();
      if (!isObject(payload) || !Array.isArray(payload.keys) || !payload.keys.every(validJwk)) {
        throw new Error('Google JWKS response is invalid.');
      }
      const keys = payload.keys as JsonWebKey[];
      this.jwksCache = { keys, expiresAt: this.clock.now() + cacheMaxAge(response.headers.get('cache-control')) };
      return keys;
    } catch {
      throw new AuthError('google_auth_failed');
    }
  }
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export class AuthError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = 'AuthError';
    this.code = code;
  }
}
