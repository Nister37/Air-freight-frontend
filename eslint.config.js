import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Course examples are independent projects with their own dependencies and lint configs.
  globalIgnores(['dist', 'Lectures/**']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/pages/**', 'src/components/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@/services/**'], message: 'Pages and components access the backend through custom hooks.' }],
      }],
    },
  },
  {
    files: ['src/hooks/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@/pages/**', '@/components/**', '@/context/**'], message: 'Hooks depend on services and models, not the UI.' }],
      }],
    },
  },
  {
    files: ['src/services/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@/pages/**', '@/components/**', '@/hooks/**', '@/context/**'], message: 'Services are the HTTP layer and depend only on services, models and utilities.' }],
      }],
    },
  },
  {
    files: ['src/model/**', 'src/utils/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@/pages/**', '@/components/**', '@/hooks/**', '@/services/**', '@/context/**'], message: 'Models and utilities stay independent from application layers.' }],
      }],
    },
  },
])
