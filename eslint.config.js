const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const forbid = (files, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

const firebase = { group: ['@react-native-firebase/*'], message: 'Firebase belongs in the data layer.' };

// The architecture rules, checked on every lint run.
module.exports = defineConfig([
  expo,
  { ignores: ['android/*', 'ios/*', '.expo/*', 'dist/*', '.impeccable/*'] },
  forbid(
    ['src/features/*/domain/**'],
    [
      firebase,
      { group: ['react', 'react-native', 'react-native-*', 'expo*', 'zustand*'], message: 'The domain layer is plain TypeScript.' },
      { group: ['**/data/*', '**/presentation/*', '@/di/*'], message: 'The domain layer depends on nothing outside itself.' },
    ],
  ),
  forbid(
    ['src/features/*/data/**'],
    [{ group: ['**/presentation/*', '@/di/*', 'zustand*'], message: 'The data layer only implements the domain.' }],
  ),
  forbid(
    ['src/features/*/presentation/**', 'src/app/**', 'src/core/**'],
    [firebase, { group: ['**/data/*'], message: 'Reach data through use cases, not directly.' }],
  ),
]);
