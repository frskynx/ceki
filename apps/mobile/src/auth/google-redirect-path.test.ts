import { describe, expect, it } from '@jest/globals';

import { isGoogleOAuthCallback } from './google-redirect-path';

const redirectUri = 'com.googleusercontent.apps.example:/oauthredirect';

describe('Google OAuth callback URL routing', () => {
  it('recognizes the configured callback URL with authorization parameters', () => {
    expect(isGoogleOAuthCallback(
      'com.googleusercontent.apps.example:/oauthredirect?code=one-time-code&state=request-state',
      redirectUri,
    )).toBe(true);
  });

  it('recognizes a callback path when the router has already removed the scheme', () => {
    expect(isGoogleOAuthCallback('/oauthredirect?error=access_denied&state=request-state', redirectUri)).toBe(true);
  });

  it('does not swallow ordinary app routes or unrelated URL schemes', () => {
    expect(isGoogleOAuthCallback('/menu', redirectUri)).toBe(false);
    expect(isGoogleOAuthCallback('https://accounts.example.test/oauthredirect?code=x', redirectUri)).toBe(false);
    expect(isGoogleOAuthCallback('/oauthredirect', '')).toBe(false);
  });
});
