
import { defineConfig, devices } from '@playwright/test';
import { configManager } from './src/config/ConfigManager';

export default defineConfig({

    // Test directory
    testDir: './tests',

    // Test file naming convention
    testMatch: '**/*.spec.ts',

    // Allow independent tests to run in parallel
    fullyParallel: true,

    // Prevent accidental test.only in CI
    forbidOnly: !!process.env.CI,

    // Retry failed tests only in CI
    retries: process.env.CI ? 1 : 0,

    // Worker configuration
    workers: process.env.CI ? 2 : undefined,

    // Default test timeout
    timeout: 30 * 1000,

    // Assertion timeout
    expect: {
        timeout: 5000
    },

    // Test artifacts
    outputDir: 'test-results/',

    // Reporting
    reporter: [
        [process.env.CI ? 'dot' : 'list'],
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never'
        }]
    ],

    // Shared test settings
    use: {

        // Application URL
        baseURL: configManager.get('baseUrl'),
        
        // Browser settings
        headless: true,

        // Viewport
        viewport: {
            width: 1366,
            height: 768
        },

        // Capture screenshot on failure
        screenshot: 'only-on-failure',

        // Record video only when test fails
        video: 'retain-on-failure',

        // Capture trace on first retry
        trace: 'on-first-retry',

        // Action timeout
        actionTimeout: 10000,

        // Navigation timeout
        navigationTimeout: 30000
    },

    // Browser projects
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }

        // Firefox and WebKit can be added
        // after the initial framework is validated.
    ]
});
