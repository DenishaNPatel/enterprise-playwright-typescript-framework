import { defineConfig, devices } from '@playwright/test';
import { configManager } from './src/config/ConfigManager';
import { EnvironmentGuard } from './src/config/EnvironmentGuard';

EnvironmentGuard.validateExecution();

const isCI = process.env.CI === 'true';

export default defineConfig({
    testDir: './tests',

    // Production can execute only explicitly tagged read-only tests.
    grep: configManager.get('environment') === 'production' ? /@read-only/ : undefined,
    // Allow independent tests to run concurrently.
    fullyParallel: true,

    // Prevent accidentally committed test.only() from passing in CI.
    forbidOnly: isCI,

    // Retry failed tests in CI to help identify intermittent failures.
    retries: isCI ? 2 : 0,

    // Limit CI workers to avoid overloading shared runners.
    workers: isCI ? 2 : undefined,

    timeout: 30_000,
    expect: {
        timeout: 10_000,
    },

    reporter: [
        ['list'],
        [
            'html',
            {
                outputFolder: 'playwright-report',
                open: 'never',
            },
        ],
        [
            'junit',
            {
                outputFile: 'test-results/junit-results.xml',
            },
        ],
        ...(isCI ? [['github'] as const] : []),
        ['./src/reporting/reporters/CustomReporter.ts'],
    ],

    outputDir: 'test-results',

    use: {
        baseURL: configManager.get('baseUrl'),
        actionTimeout: 10_000,
        navigationTimeout: 20_000,

        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
            },
        },
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox'],
            },
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari'],
            },
        },
    ],
});
