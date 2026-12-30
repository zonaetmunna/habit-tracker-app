// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // .github/scripts runs in CI with its own install of @vercel/blob.
    ignores: [
      'dist/**',
      '.expo/**',
      'node_modules/**',
      'supabase/functions/**',
      'expo-env.d.ts',
      '.github/**',
    ],
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly' } },
  },
]);
