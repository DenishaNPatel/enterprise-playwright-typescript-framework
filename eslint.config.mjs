import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'playwright-report/**',
      'test-results/**',
      'coverage/**',
      'reports/**',
      'artifacts/**',
      'blob-report/**'
    ]
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{js,mjs,cjs,ts}'],

    languageOptions: {
      globals: {
        ...globals.node
      }
    },

    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_'
        }
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': 'warn'
    }
  },

  {
    files: ['scripts/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs'
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off'
    }
  },

  {
    files: ['src/reporting/dashboard/assets/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        Chart: 'readonly'
      }
    }
  }
);