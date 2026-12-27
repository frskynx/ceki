module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx', '<rootDir>/plugins/**/*.test.ts'],
  moduleNameMapper: {
    '^react$': '<rootDir>/node_modules/react',
    '^@ceki/engine$': '<rootDir>/../../packages/engine/dist/index.js',
    '^@ceki/shared$': '<rootDir>/../../packages/shared/dist/index.js',
  },
  clearMocks: true,
};
