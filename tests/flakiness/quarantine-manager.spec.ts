import { test, expect } from '@playwright/test';

import { QuarantineManager } from '../../src/flakiness/QuarantineManager';

import type { TestStabilityMetrics } from '../../src/flakiness/FlakinessTypes';

function createMetrics(overrides: Partial<TestStabilityMetrics> = {}): TestStabilityMetrics {
    return {
        testId: 'test-001',
        title: 'Login',
        file: 'tests/ui/auth/login.spec.ts',
        project: 'chromium',

        totalRuns: 5,
        passedRuns: 3,
        failedRuns: 0,
        flakyRuns: 2,
        totalRetries: 2,

        flakyRate: 40,
        failureRate: 0,
        stabilityScore: 60,

        consecutivePasses: 0,
        stabilityLevel: 'unstable',

        ...overrides,
    };
}

test.describe('Quarantine Manager', () => {
    const manager = new QuarantineManager();

    test('should recommend quarantine for recurring flakiness', () => {
        const result = manager.evaluate(createMetrics());

        expect(result.recommendation).toBe('quarantine');
    });

    test('should recommend monitoring with insufficient data', () => {
        const result = manager.evaluate(createMetrics({ totalRuns: 2 }));

        expect(result.recommendation).toBe('monitor');
    });

    test('should identify recovery candidates', () => {
        const result = manager.evaluate(
            createMetrics({
                totalRuns: 8,
                passedRuns: 6,
                flakyRate: 25,
                consecutivePasses: 3,
            }),
        );

        expect(result.recommendation).toBe('recovery-candidate');
    });

    test('should not quarantine consistently failing tests as flaky', () => {
        const result = manager.evaluate(
            createMetrics({
                passedRuns: 0,
                failedRuns: 5,
                flakyRuns: 0,
                flakyRate: 0,
                failureRate: 100,
            }),
        );

        expect(result.recommendation).toBe('monitor');
    });
});
