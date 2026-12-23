import type { EngineError } from '@ceki/engine';

export const API_ERROR_CODES = [
  'unauthorized',
  'session_expired',
  'google_auth_failed',
  'guest_not_allowed',
  'rate_limited',
  'invalid_name',
  'name_taken',
  'invalid_room_code',
  'room_not_found',
  'already_in_room',
  'room_exists',
  'not_in_room',
  'room_full',
  'game_in_progress',
  'room_burned',
  'ready_next_not_available',
  'takeover_not_available',
  'takeover_code_invalid',
  'history_not_found',
  'bad_request',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number] | EngineError;

export interface ApiErrorResponse {
  error: { code: ApiErrorCode };
}
