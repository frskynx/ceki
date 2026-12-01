import { describe, expect, it } from 'vitest';
import { findExternalUrls } from './check-offline.js';

const reactErrorUrl = 'https://react.dev/errors/418';
const namespaceUrl = 'http://www.w3.org/2000/svg';

describe('offline URL exceptions', () => {
  it('allows a React error URL when it is only bundle text', () => {
    expect(findExternalUrls(`const message = "${reactErrorUrl}";`)).toEqual([]);
  });

  it('rejects an external fetch', () => {
    const url = 'https://example.com/image.png';
    expect(findExternalUrls(`fetch("${url}")`)).toEqual([url]);
  });

  it.each([
    { sink: 'fetch', source: `fetch("${reactErrorUrl}")` },
    { sink: 'XHR', source: `xhr.open("GET", "${reactErrorUrl}")` },
    { sink: 'dynamic import', source: `import("${reactErrorUrl}")` },
    { sink: 'static import', source: `import value from "${reactErrorUrl}";` },
    { sink: 'script src', source: `<script src="${reactErrorUrl}"></script>` },
    { sink: 'link href', source: `<link href="${reactErrorUrl}">` },
    { sink: 'CSS url()', source: `body { background: url("${reactErrorUrl}") }` },
  ])('does not allow the React error URL in a $sink request', ({ source }) => {
    expect(findExternalUrls(source)).toEqual([reactErrorUrl]);
  });

  it('allows a standard namespace URL as bundle text, but not as a fetch target', () => {
    expect(findExternalUrls(`const svgNamespace = "${namespaceUrl}";`)).toEqual([]);
    expect(findExternalUrls(`fetch("${namespaceUrl}")`)).toEqual([namespaceUrl]);
  });
});
