const GOOGLE_CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';

/**
 * @param {string} clientId
 * @returns {{ scheme: string; uri: string } | null}
 */
function googleRedirectForClient(clientId) {
  const normalizedClientId = clientId.trim();
  if (!normalizedClientId.endsWith(GOOGLE_CLIENT_ID_SUFFIX)) return null;

  const clientIdValue = normalizedClientId.slice(0, -GOOGLE_CLIENT_ID_SUFFIX.length);
  if (!/^[a-zA-Z0-9-]+$/.test(clientIdValue)) return null;

  const scheme = `com.googleusercontent.apps.${clientIdValue}`;
  return { scheme, uri: `${scheme}:/oauthredirect` };
}

module.exports = { googleRedirectForClient };
