import { test, expect } from '@playwright/test';

import { StabilityMetrics } from '../../src/flakiness/StabilityMetrics';

import type { TestStabilityObservation } from '../../src/flakiness/FlakinessTypes';

function observation(
    index: number,
    outcome: TestStabilityObservation['outcome'],
): TestStabilityObservation {
    return {
        testId: 'test-001',
        title: 'Login',
        file: 'tests/ui/auth/login.spec.ts',
        project: 'chromium',
        runId: `run-${index}`,
        timestamp: `2026-01-0${index}T00:00:00.000Z`,
        outcome,
        retries: outcome === 'flaky' ? 1 : 0,
    };
}

test.describe('Stability Metrics', () => {
    const metrics = new StabilityMetrics();

    test('should classify consistently passing tests as stable', () => {
        const result = metrics.calculate(
            [1, 2, 3, 4, 5].map((index) => observation(index, 'passed')),
        );

        expect(result[0].stabilityScore).toBe(100);
        expect(result[0].stabilityLevel).toBe('stable');
    });

    test('should identify recurring flaky outcomes', () => {
        const result = metrics.calculate([
            observation(1, 'passed'),
            observation(2, 'flaky'),
            observation(3, 'passed'),
            observation(4, 'flaky'),
            observation(5, 'passed'),
        ]);

        expect(result[0].flakyRate).toBe(40);
        expect(result[0].stabilityScore).toBe(60);
        expect(result[0].stabilityLevel).toBe('unstable');
    });

    test('should require sufficient historical data', () => {
        const result = metrics.calculate([observation(1, 'flaky')]);

        expect(result[0].stabilityLevel).toBe('insufficient-data');
    });

    test('should count consecutive successful executions', () => {
        const result = metrics.calculate([
            observation(1, 'flaky'),
            observation(2, 'passed'),
            observation(3, 'passed'),
            observation(4, 'passed'),
            observation(5, 'passed'),
        ]);

        expect(result[0].consecutivePasses).toBe(4);
    });
});
