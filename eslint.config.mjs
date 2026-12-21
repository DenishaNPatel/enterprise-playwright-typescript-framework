import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import playwright from 'eslint-plugin-playwright';
import prettierConfig from 'eslint-config-prettier';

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
            'blob-report/**',

            'site/**',
            'incoming-metrics/**',
            'public-history/**',
            'reports/**',
            'test-results/**',
            'playwright-report/**',
        ],
    },

    js.configs.recommended,
    ...tseslint.configs.recommended,

    {
        files: ['**/*.{js,mjs,cjs,ts}'],

        languageOptions: {
            globals: {
                ...globals.node,
            },
        },

        rules: {
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                },
            ],
            '@typescript-eslint/no-explicit-any': 'error',
            'no-console': 'warn',
        },
    },

    {
        files: ['scripts/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
        },
        rules: {
            '@typescript-eslint/no-require-imports': 'off',
        },
    },

    {
        files: ['src/reporting/dashboard/assets/**/*.js'],
        languageOptions: {
            globals: {
                ...globals.browser,
                Chart: 'readonly',
            },
        },
    },

    {
        files: ['src/reporting/dashboard/assets/**/*.js'],
        languageOptions: {
            globals: {
                window: 'readonly',
                document: 'readonly',
                Chart: 'readonly',
                fetch: 'readonly',
                console: 'readonly',
            },
        },
        rules: {
            'no-console': 'off',
        },
    },

    {
        ...playwright.configs['flat/recommended'],
        files: ['tests/**/*.ts'],
        rules: {
            ...playwright.configs['flat/recommended'].rules,
            'playwright/no-focused-test': 'error',
            'playwright/no-wait-for-timeout': 'error',
            'playwright/no-skipped-test': 'warn',
            'playwright/expect-expect': 'error',
        },
    },

    {
        files: ['src/reporting/reporters/CustomReporter.ts'],
        rules: {
            'no-console': 'off',
        },
    },
    prettierConfig,

    {
        files: [
            'scripts/build-public-dashboards.ts',
            'scripts/generate-dashboard.ts',
            'scripts/generate-historical-dashboard.ts',
            'scripts/prepare-pages-site.ts',
            'scripts/serve-dashboard.js',
            'scripts/serve-historical-dashboard.js',
        ],
        rules: {
            'no-console': 'off',
        },
    },
);
