import { test, expect } from '@playwright/test';

import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { HistoricalAnalytics } from '../../src/reporting/analytics/HistoricalAnalytics';
import { HistoricalDashboardBuilder } from '../../src/reporting/dashboard/HistoricalDashboardBuilder';
import { HistoryStore } from '../../src/history/HistoryStore';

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
        let persistentHistoryDirectory: string;
        let historicalAnalytics: HistoricalAnalytics;

        const createExecutionReport = (
            passRate: number,
            failureRate: number,
            flakyRate: number,
            durationMs: number,
            endTime = new Date().toISOString(),
        ): ExecutionReport => ({
            framework: 'Enterprise Playwright Framework',
            reportVersion: '1.0',
            startTime: '2026-12-18T09:00:00.000Z',
            endTime,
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

            persistentHistoryDirectory = path.join(tempDirectory, 'persistent-history');

            historicalAnalytics = new HistoricalAnalytics(
                tempDirectory,
                persistentHistoryDirectory,
            );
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

        test('should load persistent history and build chronological dashboard trends', async () => {
            const historyStore = new HistoryStore(persistentHistoryDirectory);

            const reports = [
                {
                    runId: 'persistent-run-003',
                    scope: 'api',
                    timestamp: '2026-12-20T12:00:00.000Z',
                    report: createExecutionReport(85, 10, 5, 130000, '2026-12-20T12:00:00.000Z'),
                },
                {
                    runId: 'persistent-run-001',
                    scope: 'api',
                    timestamp: '2026-12-18T12:00:00.000Z',
                    report: createExecutionReport(90, 10, 0, 120000, '2026-12-18T12:00:00.000Z'),
                },
                {
                    runId: 'persistent-run-002',
                    scope: 'api',
                    timestamp: '2026-12-19T12:00:00.000Z',
                    report: createExecutionReport(95, 5, 0, 110000, '2026-12-19T12:00:00.000Z'),
                },
            ];

            const mergeResult = await historyStore.merge(reports);

            expect(mergeResult.added).toBe(3);
            expect(mergeResult.retained).toBe(3);

            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(3);
            expect(analytics.averagePassRate).toBeCloseTo(90);
            expect(analytics.averageFailureRate).toBeCloseTo(8.3333, 3);
            expect(analytics.averageFlakyRate).toBeCloseTo(1.6667, 3);
            expect(analytics.averageExecutionDurationMs).toBe(120000);

            // Verify chronological ordering.
            expect(analytics.passRateTrend.map((item) => item.executionDate)).toEqual([
                '2026-12-18T12:00:00.000Z',
                '2026-12-19T12:00:00.000Z',
                '2026-12-20T12:00:00.000Z',
            ]);

            // Verify all trend series contain the same number of executions.
            expect(analytics.passRateTrend).toHaveLength(3);
            expect(analytics.failureTrend).toHaveLength(3);
            expect(analytics.flakyTestTrend).toHaveLength(3);
            expect(analytics.executionDurationTrend).toHaveLength(3);

            // Verify dashboard output.
            const dashboardBuilder = new HistoricalDashboardBuilder();
            const dashboard = dashboardBuilder.build(analytics);

            expect(dashboard.totalRuns).toBe(3);
            expect(dashboard.averagePassRate).toBeCloseTo(90);
            expect(dashboard.passRateTrend).toHaveLength(3);
            expect(dashboard.failureTrend).toHaveLength(3);
            expect(dashboard.flakyTestTrend).toHaveLength(3);
            expect(dashboard.executionDurationTrend).toHaveLength(3);

            // Internal run IDs must not appear in dashboard trend objects.
            for (const trend of [
                ...dashboard.passRateTrend,
                ...dashboard.failureTrend,
                ...dashboard.flakyTestTrend,
                ...dashboard.executionDurationTrend,
            ]) {
                expect(trend).not.toHaveProperty('runId');
            }
        });

        test('should not count the same run twice across legacy and persistent history', async () => {
            const report = createExecutionReport(90, 10, 0, 120000, '2026-12-21T12:00:00.000Z');

            const legacyRecord = await historicalAnalytics.recordExecution(report);

            const historyStore = new HistoryStore(persistentHistoryDirectory);

            const mergeResult = await historyStore.merge([
                {
                    runId: legacyRecord.runId,
                    scope: 'local',
                    timestamp: report.endTime,
                    report,
                },
            ]);

            expect(mergeResult.added).toBe(1);

            const history = await historicalAnalytics.getExecutionHistory();

            expect(history).toHaveLength(1);
            expect(history[0].runId).toBe(legacyRecord.runId);

            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(1);
            expect(analytics.passRateTrend).toHaveLength(1);
            expect(analytics.failureTrend).toHaveLength(1);
            expect(analytics.flakyTestTrend).toHaveLength(1);
            expect(analytics.executionDurationTrend).toHaveLength(1);
        });

        test('should preserve identical run IDs across different scopes', async () => {
            const historyStore = new HistoryStore(persistentHistoryDirectory);

            const timestamp = '2026-12-22T12:00:00.000Z';

            const mergeResult = await historyStore.merge([
                {
                    runId: 'shared-run-001',
                    scope: 'api',
                    timestamp,
                    report: createExecutionReport(90, 10, 0, 120000, timestamp),
                },
                {
                    runId: 'shared-run-001',
                    scope: 'ui-chromium',
                    timestamp,
                    report: createExecutionReport(80, 20, 0, 140000, timestamp),
                },
            ]);

            expect(mergeResult.retained).toBe(2);

            const history = await historicalAnalytics.getExecutionHistory();

            expect(history).toHaveLength(2);

            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(2);
            expect(analytics.averagePassRate).toBeCloseTo(85);
            expect(analytics.averageFailureRate).toBeCloseTo(15);
            expect(analytics.averageExecutionDurationMs).toBe(130000);

            expect(analytics.passRateTrend).toHaveLength(2);
            expect(analytics.failureTrend).toHaveLength(2);
            expect(analytics.flakyTestTrend).toHaveLength(2);
            expect(analytics.executionDurationTrend).toHaveLength(2);

            const dashboard = new HistoricalDashboardBuilder().build(analytics);

            expect(dashboard.totalRuns).toBe(2);
            expect(dashboard.averagePassRate).toBeCloseTo(85);
            expect(dashboard.passRateTrend).toHaveLength(2);
        });

        test('should deduplicate identical run IDs within the same scope', async () => {
            const historyStore = new HistoryStore(persistentHistoryDirectory);

            const timestamp = '2026-12-22T12:00:00.000Z';

            const entry = {
                runId: 'duplicate-run-001',
                scope: 'api',
                timestamp,
                report: createExecutionReport(90, 10, 0, 120000, timestamp),
            };

            await historyStore.merge([entry]);

            const mergeResult = await historyStore.merge([entry]);

            expect(mergeResult.retained).toBe(1);

            const history = await historicalAnalytics.getExecutionHistory();

            expect(history).toHaveLength(1);
            expect(history[0].runId).toBe('duplicate-run-001');

            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(1);
            expect(analytics.averagePassRate).toBeCloseTo(90);

            expect(analytics.passRateTrend).toHaveLength(1);
            expect(analytics.failureTrend).toHaveLength(1);
            expect(analytics.flakyTestTrend).toHaveLength(1);
            expect(analytics.executionDurationTrend).toHaveLength(1);
        });

        test('should prioritize persistent history over legacy history', async () => {
            const timestamp = '2026-12-22T12:00:00.000Z';

            const legacyReport = createExecutionReport(70, 30, 0, 150000, timestamp);

            const legacyRecord = await historicalAnalytics.recordExecution(legacyReport);

            const persistentReport = createExecutionReport(95, 5, 0, 100000, timestamp);

            const historyStore = new HistoryStore(persistentHistoryDirectory);

            await historyStore.merge([
                {
                    runId: legacyRecord.runId,
                    scope: 'local',
                    timestamp,
                    report: persistentReport,
                },
            ]);

            const history = await historicalAnalytics.getExecutionHistory();

            expect(history).toHaveLength(1);
            expect(history[0].runId).toBe(legacyRecord.runId);

            const analytics = await historicalAnalytics.generateHistoricalAnalytics();

            expect(analytics.totalRuns).toBe(1);

            // Persistent report values must override legacy values.
            expect(analytics.averagePassRate).toBeCloseTo(95);
            expect(analytics.averageFailureRate).toBeCloseTo(5);
            expect(analytics.averageExecutionDurationMs).toBe(100000);

            expect(analytics.passRateTrend).toHaveLength(1);
            expect(analytics.failureTrend).toHaveLength(1);
            expect(analytics.flakyTestTrend).toHaveLength(1);
            expect(analytics.executionDurationTrend).toHaveLength(1);
        });
    },
);
