import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'src/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['packages/engine/src/**/*.ts', 'apps/server/src/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Inject a secure random source; do not use Math.random.',
        },
      ],
    },
  },
  {
    files: ['packages/engine/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['fastify', 'react', 'react-native'],
          patterns: ['node:*'],
        },
      ],
    },
  },
);
