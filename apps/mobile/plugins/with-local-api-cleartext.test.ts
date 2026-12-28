import { describe, expect, it } from '@jest/globals';

import { enableLocalApiCleartext } from './with-local-api-cleartext';

describe('local API cleartext config', () => {
  it('permits HTTP for the loopback-only local dev artifact', () => {
    const application: { $: Record<string, string | undefined> } = {
      $: { 'android:label': 'Ceki' },
    };

    enableLocalApiCleartext(application);

    expect(application.$['android:usesCleartextTraffic']).toBe('true');
  });
});
