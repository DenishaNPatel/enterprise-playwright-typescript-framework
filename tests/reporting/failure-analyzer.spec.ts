import { test, expect } from '@playwright/test';

import { FailureAnalyzer } from '../../src/reporting/failure/FailureAnalyzer';
import type { TestErrorDetails } from '../../src/reporting/types/ReportTypes';

test.describe(
    'FailureAnalyzer',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-004' },
            { type: 'feature', description: 'Failure Analysis' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    () => {
        let analyzer: FailureAnalyzer;

        test.beforeEach(() => {
            analyzer = new FailureAnalyzer();
        });

        test('should classify locator failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Locator not found: [data-test="login-button"]',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('locator');
            expect(result.confidence).toBe('high');
            expect(result.matchedRules).toContain('LOCATOR_NOT_FOUND');
        });

        test('should classify locator timeout failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'waiting for locator(".inventory_item") timed out',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('locator');
            expect(result.matchedRules).toContain('LOCATOR_TIMEOUT');
        });

        test('should classify assertion failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Assertion failed: expected Products, received Login',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('assertion');
            expect(result.matchedRules).toContain('ASSERTION_FAILED');
        });

        test('should classify navigation failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'page.goto: Navigation failed',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('navigation');
            expect(result.matchedRules).toContain('NAVIGATION_FAILED');
        });

        test('should classify network failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'net::ERR_CONNECTION_REFUSED',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('network');
            expect(result.matchedRules).toContain('NETWORK_ERROR');
        });

        test('should classify API failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'API request failed with HTTP 500',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('api');
            expect(result.matchedRules).toContain('API_FAILURE');
        });

        test('should classify invalid test data', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Schema validation failed for test data',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('test-data');
            expect(result.matchedRules).toContain('TEST_DATA_INVALID');
        });

        test('should classify configuration failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Missing environment variable BASE_URL',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('configuration');
            expect(result.severity).toBe('critical');
            expect(result.matchedRules).toContain('CONFIGURATION_ERROR');
        });

        test('should classify browser environment failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Browser has been closed unexpectedly',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('environment');
            expect(result.severity).toBe('critical');
            expect(result.matchedRules).toContain('BROWSER_ENVIRONMENT');
        });

        test('should classify generic timeout failures', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Timeout 30000ms exceeded',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('timeout');
            expect(result.matchedRules).toContain('GENERIC_TIMEOUT');
        });

        test('should return unknown for unrecognized errors', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Unexpected business workflow behavior',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('unknown');
            expect(result.confidence).toBe('low');
            expect(result.matchedRules).toHaveLength(0);
        });

        test('should handle empty error arrays', () => {
            const result = analyzer.analyze([]);

            expect(result.category).toBe('unknown');
            expect(result.matchedRules).toHaveLength(0);
            expect(result.probableCauses.length).toBeGreaterThan(0);
        });

        test('should handle errors with empty messages', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: ' ',
                    stack: '',
                    value: '',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('unknown');
        });

        test('should retain multiple matching rules', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'page.goto failed with net::ERR_CONNECTION_REFUSED',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('navigation');
            expect(result.matchedRules).toContain('NAVIGATION_FAILED');
            expect(result.matchedRules).toContain('NETWORK_ERROR');
        });

        test('should select the highest severity among matching rules', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'page.goto failed with net::ERR_CONNECTION_REFUSED',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.severity).toBe('high');
        });

        test('should remove duplicate probable causes and actions', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'page.goto failed with net::ERR_CONNECTION_REFUSED',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(new Set(result.probableCauses).size).toBe(result.probableCauses.length);

            expect(new Set(result.recommendedActions).size).toBe(result.recommendedActions.length);
        });

        test('should analyze error stack traces', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Test execution failed',
                    stack: 'Error: net::ERR_CONNECTION_REFUSED',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(result.category).toBe('network');
        });

        test('should not expose raw error text in the analysis', () => {
            const errors: TestErrorDetails[] = [
                {
                    message: 'Unexpected business workflow behavior',
                },
            ];

            const result = analyzer.analyze(errors);

            expect(JSON.stringify(result)).not.toContain('Unexpected business workflow behavior');
        });
    },
);
