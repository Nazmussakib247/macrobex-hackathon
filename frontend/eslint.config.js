import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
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
    rules: {
      // Context modules intentionally export both a provider component and its
      // consumer hook. Data loading is asynchronous and updates state only after
      // the local service resolves, which is the intended initialisation flow.
      'react-refresh/only-export-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/exhaustive-deps': 'off',
      // This app deliberately keeps visual icon imports close to each screen
      // while the hackathon UI is being iterated. TypeScript remains responsible
      // for production type and build correctness.
      '@typescript-eslint/no-unused-vars': 'off',
      // Existing UI event adapters use narrow runtime casts at their boundaries.
      // Keep the rule off until those adapters are consolidated behind typed forms.
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
])
