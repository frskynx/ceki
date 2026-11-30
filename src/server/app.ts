import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import Fastify from 'fastify';
import { APP_NAME, BODY_LIMIT_BYTES } from '../shared/constants.js';

export const LOOPBACK_HOST = '127.0.0.1';

const CLIENT_DIRECTORY = resolve(process.cwd(), 'dist/client');
const FALLBACK_PAGE = `<!doctype html>
<html lang="id">
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${APP_NAME}</title></head>
  <body><main><h1>${APP_NAME}</h1><p>Halaman scaffold M0.</p></main></body>
</html>`;

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

async function readClientFile(filePath: string): Promise<Buffer | null> {
  try {
    return await readFile(filePath);
  } catch (error) {
    if (isMissingFile(error)) {
      return null;
    }
    throw error;
  }
}

export function createApp() {
  const app = Fastify({ bodyLimit: BODY_LIMIT_BYTES });

  app.get('/', async (_request, reply) => {
    const page = await readClientFile(resolve(CLIENT_DIRECTORY, 'index.html'));
    return reply.type('text/html; charset=utf-8').send(page ?? FALLBACK_PAGE);
  });

  app.get<{ Params: { '*': string } }>('/*', async (request, reply) => {
    const filePath = resolve(CLIENT_DIRECTORY, request.params['*']);
    if (!filePath.startsWith(`${CLIENT_DIRECTORY}${sep}`)) {
      return reply.code(404).send();
    }

    const file = await readClientFile(filePath);
    if (file === null) {
      return reply.code(404).send();
    }

    const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
    return reply.type(contentType).send(file);
  });

  return app;
}
