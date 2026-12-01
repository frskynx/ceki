import { readFile, readdir } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const clientDirectory = join(process.cwd(), 'dist', 'client');
const serverDirectory = join(process.cwd(), 'dist', 'server');
const textExtensions = new Set(['.css', '.html', '.js', '.json', '.map', '.svg', '.txt']);
const namespaceUrls = new Set([
  'http://www.w3.org/1999/xhtml',
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/XML/1998/namespace',
  'http://www.w3.org/1998/Math/MathML',
  'https://www.w3.org/1999/xhtml',
  'https://www.w3.org/2000/svg',
  'https://www.w3.org/1999/xlink',
]);
const reactErrorTextPrefix = 'https://react.dev/errors/';
const requestSinkPatterns = [
  /\bfetch\s*\(\s*["'`]\s*$/u,
  /\bimport\s*\(\s*["'`]\s*$/u,
  /\b(?:import|export)\b[^;]*?\bfrom\s*["'`]\s*$/u,
  /\.open\s*\([^)]*,\s*["'`]\s*$/u,
  /<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*(?:["'`]\s*)?$/iu,
  /\burl\s*\(\s*(?:["'`]\s*)?$/iu,
];

function isRequestSinkReference(content: string, urlIndex: number): boolean {
  const precedingContent = content.slice(Math.max(0, urlIndex - 1000), urlIndex);
  return requestSinkPatterns.some((pattern) => pattern.test(precedingContent));
}

export function findExternalUrls(content: string): string[] {
  const externalUrls: string[] = [];
  for (const match of content.matchAll(/https?:\/\/[^\s"'`<>)]*/gu)) {
    const url = match[0].replace(/[),.;]+$/u, '');
    const isAllowedText = namespaceUrls.has(url) || url.startsWith(reactErrorTextPrefix);
    if (!isAllowedText || isRequestSinkReference(content, match.index)) externalUrls.push(url);
  }
  return externalUrls;
}

async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : entry.isFile() ? [path] : [];
  }));
  return nested.flat();
}

async function checkOffline(): Promise<void> {
  const clientFiles = await filesIn(clientDirectory);
  if (clientFiles.length === 0) throw new Error('dist/client is empty; run npm run build first.');

  const externalReferences: string[] = [];
  for (const file of clientFiles) {
    if (!textExtensions.has(extname(file))) continue;
    const content = await readFile(file, 'utf8');
    externalReferences.push(...findExternalUrls(content).map((url) => `${relative(clientDirectory, file)}: ${url}`));
  }
  if (externalReferences.length > 0) {
    throw new Error(`External URLs found in dist/client:\n${externalReferences.join('\n')}`);
  }

  const appFile = join(serverDirectory, 'server', 'app.js');
  const productionEntry = join(serverDirectory, 'server', 'main.js');
  const developmentEntry = join(serverDirectory, 'server', 'dev.js');
  const [appSource, productionSource, developmentSource] = await Promise.all([
    readFile(appFile, 'utf8'),
    readFile(productionEntry, 'utf8'),
    readFile(developmentEntry, 'utf8'),
  ]);
  if (!/LOOPBACK_HOST\s*=\s*['"]127\.0\.0\.1['"]/u.test(appSource)) {
    throw new Error('Server loopback default is not fixed to 127.0.0.1.');
  }
  if (!/\.listen\(\{\s*host:\s*parseBindHost\(process\.env\.CEKI_BIND_HOST\)/u.test(productionSource)) {
    throw new Error('Production server does not use the validated CEKI_BIND_HOST setting.');
  }
  if (!/\.listen\(\{\s*host:\s*LOOPBACK_HOST\b/u.test(developmentSource)) {
    throw new Error('Development server does not bind to LOOPBACK_HOST.');
  }

  console.log(`Offline check passed: scanned ${clientFiles.length} client files; production defaults to 127.0.0.1 and accepts only a specific IPv4 bind address.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkOffline();
}
