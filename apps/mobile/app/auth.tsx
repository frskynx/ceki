import { exchangeCodeAsync } from 'expo-auth-session';
import { router } from 'expo-router';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ActionButton } from '../src/components/ActionButton';
import { Panel, Screen } from '../src/components/Screen';
import { ApiError } from '../src/api/client';
import { GOOGLE_ANDROID_CLIENT_ID, GOOGLE_ANDROID_REDIRECT_URI } from '../src/config';
import { id, messageForApiError } from '../src/i18n/id';
import { useApp } from '../src/state/app-context';
import { colors, fontFamily, textSize } from '../src/theme/tokens';

WebBrowser.maybeCompleteAuthSession();

class GoogleExchangeError extends Error {}

async function exchangeGoogleIdToken(clientId: string, code: string, redirectUri: string, codeVerifier: string): Promise<string> {
  try {
    const tokens = await exchangeCodeAsync({
      clientId,
      code,
      redirectUri,
      extraParams: { code_verifier: codeVerifier },
    }, Google.discovery);
    if (!tokens.idToken) throw new GoogleExchangeError();
    return tokens.idToken;
  } catch (error) {
    if (error instanceof GoogleExchangeError) throw error;
    throw new GoogleExchangeError();
  }
}

export default function AuthRoute() {
  if (GOOGLE_ANDROID_CLIENT_ID.length === 0 || GOOGLE_ANDROID_REDIRECT_URI.length === 0) {
    return (
      <Screen>
        <Panel>
          <Text accessibilityRole="header" style={styles.title}>{id.auth.title}</Text>
          <Text style={styles.body}>{id.auth.description}</Text>
          <Text accessibilityRole="alert" style={styles.error}>{id.auth.missingClient}</Text>
          <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
        </Panel>
      </Screen>
    );
  }

  return <GoogleSignIn clientId={GOOGLE_ANDROID_CLIENT_ID} />;
}

function GoogleSignIn({ clientId }: { clientId: string }) {
  const { loginGoogle } = useApp();
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: clientId,
    redirectUri: GOOGLE_ANDROID_REDIRECT_URI,
    scopes: ['openid', 'profile', 'email'],
    usePKCE: true,
    shouldAutoExchangeCode: false,
    selectAccount: true,
  });
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const processedResponse = useRef<typeof response>(null);

  useEffect(() => {
    if (response === null || processedResponse.current === response) return;
    processedResponse.current = response;

    if (response.type === 'cancel' || response.type === 'dismiss') {
      setErrorMessage(id.auth.cancelled);
      return;
    }
    if (response.type !== 'success') {
      setErrorMessage(id.errors.google_auth_failed);
      return;
    }

    const code = response.params.code;
    const codeVerifier = request?.codeVerifier;
    if (!code || !request || !codeVerifier) {
      setErrorMessage(id.auth.exchangeFailed);
      return;
    }

    setBusy(true);
    void exchangeGoogleIdToken(clientId, code, request.redirectUri, codeVerifier).then((idToken) =>
      loginGoogle(idToken),
    ).then(() => {
      router.replace('/menu');
    }).catch((error: unknown) => {
      if (error instanceof ApiError) setErrorMessage(messageForApiError(error.code));
      else if (error instanceof GoogleExchangeError) setErrorMessage(id.auth.exchangeFailed);
      else setErrorMessage(id.errors.network);
    }).finally(() => setBusy(false));
  }, [clientId, loginGoogle, request, response]);

  return (
    <Screen>
      <Panel>
        <Text accessibilityRole="header" style={styles.title}>{id.auth.title}</Text>
        <Text style={styles.body}>{id.auth.description}</Text>
        {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
        <ActionButton
          label={busy ? id.common.loading : id.auth.start}
          disabled={request === null || busy}
          onPress={() => {
            setErrorMessage('');
            void promptAsync().catch(() => setErrorMessage(id.errors.network));
          }}
        />
        <ActionButton label={id.common.back} onPress={() => router.back()} variant="secondary" />
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontFamily: fontFamily.display,
    fontSize: textSize.title,
    textAlign: 'center',
  },
  body: {
    color: colors.inkSoft,
    fontFamily: fontFamily.body,
    fontSize: textSize.body,
    textAlign: 'center',
  },
  error: {
    color: colors.dangerInk,
    fontFamily: fontFamily.body,
    fontSize: textSize.caption,
    fontWeight: '800',
    textAlign: 'center',
  },
});
