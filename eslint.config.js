import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/coverage/**', '**/node_modules/**', 'backend/src/generated/**'],
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['frontend/**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommended],
    languageOptions: {
      globals: globals.browser,
    },
  },
  ...[
    ['platform', ['@/agency/**', '@/customer/**', '**/agency/**', '**/customer/**']],
    ['agency', ['@/platform/**', '@/customer/**', '**/platform/**', '**/customer/**']],
    ['customer', ['@/platform/**', '@/agency/**', '**/platform/**', '**/agency/**']],
  ].map(([persona, patterns]) => ({
    files: [`frontend/src/${persona}/**/*.{ts,tsx}`],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: patterns,
              message: 'Personas may import only from shared code, not another persona.',
            },
          ],
        },
      ],
    },
  }))
)
