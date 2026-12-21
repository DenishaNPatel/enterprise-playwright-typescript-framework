import { test, expect } from '@playwright/test';

import { HistoricalDashboardBuilder } from '../../src/reporting/dashboard/HistoricalDashboardBuilder';

import type { HistoricalAnalyticsSummary } from '../../src/reporting/types/ReportTypes';

test.describe('HistoricalDashboardBuilder - Public Data Sanitization', () => {
    const builder = new HistoricalDashboardBuilder();

    const analytics: HistoricalAnalyticsSummary = {
        totalRuns: 1,
        averagePassRate: 90,
        averageFailureRate: 10,
        averageFlakyRate: 0,
        averageExecutionDurationMs: 5000,

        passRateTrend: [
            {
                runId: 'internal-run-123',
                executionDate: '2026-12-21T10:00:00.000Z',
                passRate: 90,
                totalTests: 10,
                passed: 9,
                failed: 1,
            },
        ],

        failureTrend: [
            {
                runId: 'internal-run-123',
                executionDate: '2026-12-21T10:00:00.000Z',
                failureRate: 10,
                failed: 1,
                totalTests: 10,
            },
        ],

        flakyTestTrend: [
            {
                runId: 'internal-run-123',
                executionDate: '2026-12-21T10:00:00.000Z',
                flakyRate: 0,
                flakyTests: 0,
                totalTests: 10,
            },
        ],

        executionDurationTrend: [
            {
                runId: 'internal-run-123',
                executionDate: '2026-12-21T10:00:00.000Z',
                durationMs: 5000,
                averageTestDurationMs: 500,
            },
        ],
    };

    test('should remove internal run identifiers from all public trend arrays', () => {
        const result = builder.build(analytics);

        const trends = [
            ...result.passRateTrend,
            ...result.failureTrend,
            ...result.flakyTestTrend,
            ...result.executionDurationTrend,
        ];

        for (const trend of trends) {
            expect(trend).not.toHaveProperty('runId');
        }
    });

    test('should preserve historical trend metrics and execution dates', () => {
        const result = builder.build(analytics);

        expect(result.passRateTrend[0]).toEqual({
            executionDate: '2026-12-21T10:00:00.000Z',
            passRate: 90,
            totalTests: 10,
            passed: 9,
            failed: 1,
        });

        expect(result.failureTrend[0]).toEqual({
            executionDate: '2026-12-21T10:00:00.000Z',
            failureRate: 10,
            failed: 1,
            totalTests: 10,
        });

        expect(result.flakyTestTrend[0]).toEqual({
            executionDate: '2026-12-21T10:00:00.000Z',
            flakyRate: 0,
            flakyTests: 0,
            totalTests: 10,
        });

        expect(result.executionDurationTrend[0]).toEqual({
            executionDate: '2026-12-21T10:00:00.000Z',
            durationMs: 5000,
            averageTestDurationMs: 500,
        });
    });

    test('should preserve historical KPI values', () => {
        const result = builder.build(analytics);

        expect(result).toMatchObject({
            totalRuns: 1,
            averagePassRate: 90,
            averageFailureRate: 10,
            averageFlakyRate: 0,
            averageExecutionDurationMs: 5000,
        });
    });
});
