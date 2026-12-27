import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/engine/src/**/*.test.ts', 'apps/server/src/**/*.test.ts', 'scripts/check-offline.test.ts'],
    environment: 'node',
    maxWorkers: 1,
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
