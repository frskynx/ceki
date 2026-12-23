import type { ApiErrorCode } from '@ceki/shared';

export class HttpError extends Error {
  readonly code: ApiErrorCode;
  readonly statusCode: number;

  constructor(code: ApiErrorCode, statusCode = 400) {
    super(code);
    this.name = 'HttpError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
