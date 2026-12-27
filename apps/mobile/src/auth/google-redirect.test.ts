import { googleRedirectForClient } from '../../plugins/google-redirect.cjs';

describe('Google Android redirect', () => {
  it('uses the reverse-client-ID scheme enabled for the Android OAuth client', () => {
    expect(googleRedirectForClient('981937588885-fo6j3lv3dgmut2o5gtucsj9li941p6e1.apps.googleusercontent.com')).toEqual({
      scheme: 'com.googleusercontent.apps.981937588885-fo6j3lv3dgmut2o5gtucsj9li941p6e1',
      uri: 'com.googleusercontent.apps.981937588885-fo6j3lv3dgmut2o5gtucsj9li941p6e1:/oauthredirect',
    });
  });

  it('does not configure a redirect for a missing or non-Google client ID', () => {
    expect(googleRedirectForClient('')).toBeNull();
    expect(googleRedirectForClient('not-an-android-client')).toBeNull();
  });
});
