import { isGoogleOAuthCallback } from '../src/auth/google-redirect-path';
import { GOOGLE_ANDROID_REDIRECT_URI } from '../src/config';

export function redirectSystemPath({ path }: { path: string; initial: boolean }): string | null {
  return isGoogleOAuthCallback(path, GOOGLE_ANDROID_REDIRECT_URI) ? null : path;
}
