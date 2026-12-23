import { MAX_NAME_CODEPOINTS } from './server-constants.js';

export type NameResult = { ok: true; value: string } | { ok: false };

export function normalizeName(input: unknown): NameResult {
  if (typeof input !== 'string') return { ok: false };
  const value = input.trim();
  const length = [...value].length;
  if (length < 1 || length > MAX_NAME_CODEPOINTS || /[\u0000-\u001f\u007f-\u009f]/u.test(value)) return { ok: false };
  return { ok: true, value };
}

export function nameKey(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('en-US');
}
