import { test, expect } from '@playwright/test';

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { HistoricalAnalytics } from '../../src/reporting/analytics/HistoricalAnalytics';

import { HistoricalDashboardBuilder } from '../../src/reporting/dashboard/HistoricalDashboardBuilder';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

test.describe(
    'Historical Analytics Integration',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-006' },
            { type: 'feature', description: 'Historical Reporting' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    () => {
        let tempDirectory: string;
        let historicalAnalytics: HistoricalAnalytics;

        const createExecutionReport = (
            passRate: number,
            failureRate: number,
            flakyRate: number,
            durationMs: number,
        ): ExecutionReport => ({
            framework: 'Enterprise Playwright Framework',
            reportVersion: '1.0',
            startTime: '2026-12-18T09:00:00.000Z',
            endTime: new Date().toISOString(),
            durationMs,
            overallStatus: 'passed',

            summary: {
                totalTests: 10,
                passed: 9,
                failed: 1,
                skipped: 0,
                flaky: flakyRate > 0 ? 1 : 0,
                interrupted: 0,
                totalAttempts: 10 + (flakyRate > 0 ? 1 : 0),
                totalRetries: flakyRate > 0 ? 1 : 0,
            },

            analytics: {
                passRate,
                failureRate,
                flakyRate,
                averageTestDurationMs: durationMs / 10,
                totalTestExecutionDurationMs: durationMs,
                totalRetries: flakyRate > 0 ? 1 : 0,

                statusDistribution: {
                    passed: 9,
                    failed: 1,
                    skipped: 0,
                    flaky: flakyRate > 0 ? 1 : 0,
                    interrupted: 0,
                },

                projectMetrics: [],
                slowestTests: [],
            },

            tests: [],
        });

        test.beforeEach(async () => {
            tempDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'historical-integration-'));

            historicalAnalytics = new HistoricalAnalytics(tempDirectory);
        });

        test.afterEach(async () => {
            await fs.rm(tempDirectory, {
                recursive: true,
                force: true,
            });
        });

        test('should store multiple runs and build historical dashboard data', async () => {
            const reports = [
                createExecutionReport(90, 10, 0, 120000),
                createExecutionReport(95, 5, 0, 110000),
                createExecutionReport(85, 10, 5, 130000),
            ];

            for (const report of reports) {
                await historicalAnalytics.recordExecution(report);
            }

            // Verify historical storage.
            const history = await historicalAnalytics.getExecutionHistory();

            expect(history).toHaveLength(3);

            expect(new Set(history.map((item) => item.runId)).size).toBe(3);

            // Verify historical analytics.
            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(3);
            expect(analytics.averagePassRate).toBeCloseTo(90);
            expect(analytics.averageFailureRate).toBeCloseTo(8.3333, 3);
            expect(analytics.averageFlakyRate).toBeCloseTo(1.6667, 3);
            expect(analytics.averageExecutionDurationMs).toBe(120000);

            // Verify dashboard data.
            const dashboardBuilder = new HistoricalDashboardBuilder();

            const dashboardData = dashboardBuilder.build(analytics);

            expect(dashboardData.totalRuns).toBe(3);
            expect(dashboardData.passRateTrend).toHaveLength(3);
            expect(dashboardData.failureTrend).toHaveLength(3);
            expect(dashboardData.flakyTestTrend).toHaveLength(3);
            expect(dashboardData.executionDurationTrend).toHaveLength(3);

            expect(dashboardData.averagePassRate).toBeCloseTo(90);
        });

        test('should preserve complete individual execution reports', async () => {
            const report = createExecutionReport(90, 10, 0, 120000);

            const record = await historicalAnalytics.recordExecution(report);

            const savedReportPath = path.resolve(record.reportPath);

            // The record path is relative to the process working directory.
            // This test uses an isolated directory, so resolve the file directly.
            const runsDirectory = path.join(tempDirectory, 'runs');
            const savedFiles = await fs.readdir(runsDirectory);

            expect(savedFiles).toContain(`${record.runId}.json`);

            const savedReport = JSON.parse(
                await fs.readFile(path.join(runsDirectory, `${record.runId}.json`), 'utf-8'),
            );

            expect(savedReport.runId).toBe(record.runId);
            expect(savedReport.analytics.passRate).toBe(90);
            expect(savedReport.summary.totalTests).toBe(10);

            expect(savedReportPath).toContain(record.runId);
        });
    },
);
