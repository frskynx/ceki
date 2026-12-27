export function isGoogleOAuthCallback(path: string, redirectUri: string): boolean {
  if (path.length === 0 || redirectUri.length === 0) return false;

  try {
    const expected = new URL(redirectUri);
    const incoming = new URL(path, expected);
    return incoming.protocol === expected.protocol &&
      incoming.hostname === expected.hostname &&
      incoming.pathname === expected.pathname;
  } catch {
    return false;
  }
}
