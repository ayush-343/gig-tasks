module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  watchman: false,
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
};
