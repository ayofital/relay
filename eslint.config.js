// ESLint settings for Relay: rules that catch likely bugs, beyond what tsc checks.
// Docs: https://eslint.org/docs/latest/use/configure/ and https://typescript-eslint.io/getting-started
import { defineConfig } from 'eslint/config';
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // Folders that are generated or installed, never written by hand.
  { ignores: ['node_modules/', 'coverage/', 'dist/'] },

  // ESLint's own recommended rules for any JavaScript.
  eslint.configs.recommended,

  // typescript-eslint's strictest rule set. "TypeChecked" rules read your types,
  // so they catch things like a promise you forgot to await.
  tseslint.configs.strictTypeChecked,

  // Let the type-checked rules find tsconfig.json by themselves.
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },

  // Plain .js files (like this one) aren't covered by tsconfig.json, so skip type-checked rules there.
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
  },
);
