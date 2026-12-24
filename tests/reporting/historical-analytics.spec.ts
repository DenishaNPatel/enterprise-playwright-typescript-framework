import { test, expect } from '@playwright/test';

import { HistoricalAnalytics } from '../../src/reporting/analytics/HistoricalAnalytics';

import type { HistoricalExecutionRecord } from '../../src/reporting/types/ReportTypes';

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test.describe(
    'Historical Analytics',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-005' },
            { type: 'feature', description: 'Historical Analytics' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    () => {
        let tempDirectory: string;
        let historicalAnalytics: HistoricalAnalytics;

        const createExecution = (
            runId: string,
            passRate: number,
            failureRate: number,
            flakyRate: number,
            durationMs: number,
            totalTests = 10,
            passed = 9,
            failed = 1,
            flaky = 0,
            endTime = '2026-12-18T10:00:00.000Z',
        ): HistoricalExecutionRecord => ({
            runId,
            framework: 'Enterprise Playwright Framework',
            reportVersion: '1.0',
            startTime: '2026-12-18T09:00:00.000Z',
            endTime,
            durationMs,
            overallStatus: 'passed',
            summary: {
                totalTests,
                passed,
                failed,
                skipped: 0,
                flaky,
                interrupted: 0,
                totalAttempts: totalTests + flaky,
                totalRetries: flaky,
            },
            analytics: {
                passRate,
                failureRate,
                flakyRate,
                averageTestDurationMs: durationMs / totalTests,
                totalTestExecutionDurationMs: durationMs,
                totalRetries: flaky,
                statusDistribution: {
                    passed,
                    failed,
                    skipped: 0,
                    flaky,
                    interrupted: 0,
                },
                projectMetrics: [],
                slowestTests: [],
            },
            reportPath: `reports/history/runs/${runId}.json`,
            recordedAt: endTime,
        });

        test.beforeEach(async () => {
            tempDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'historical-analytics-'));

            const persistentHistoryDirectory = path.join(tempDirectory, 'persistent-history');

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

        test('should return empty analytics when no history exists', async () => {
            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.totalRuns).toBe(0);
            expect(result.averagePassRate).toBe(0);
            expect(result.averageFailureRate).toBe(0);
            expect(result.averageFlakyRate).toBe(0);
            expect(result.averageExecutionDurationMs).toBe(0);

            expect(result.passRateTrend).toHaveLength(0);
            expect(result.failureTrend).toHaveLength(0);
            expect(result.flakyTestTrend).toHaveLength(0);
            expect(result.executionDurationTrend).toHaveLength(0);
        });

        test('should calculate analytics for a single execution', async () => {
            const execution = createExecution('run-001', 90, 10, 0, 120000);

            await saveExecution(execution);

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.totalRuns).toBe(1);
            expect(result.averagePassRate).toBe(90);
            expect(result.averageFailureRate).toBe(10);
            expect(result.averageFlakyRate).toBe(0);
            expect(result.averageExecutionDurationMs).toBe(120000);
        });

        test('should calculate averages across multiple executions', async () => {
            const executions = [
                createExecution('run-001', 90, 10, 0, 120000),
                createExecution('run-002', 95, 5, 0, 110000),
                createExecution('run-003', 85, 10, 5, 130000),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.totalRuns).toBe(3);
            expect(result.averagePassRate).toBeCloseTo(90);
            expect(result.averageFailureRate).toBeCloseTo(8.3333, 3);
            expect(result.averageFlakyRate).toBeCloseTo(1.6667, 3);
            expect(result.averageExecutionDurationMs).toBe(120000);
        });

        test('should generate accurate pass-rate trends', async () => {
            const executions = [
                createExecution('run-001', 90, 10, 0, 120000),
                createExecution('run-002', 95, 5, 0, 110000),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.passRateTrend).toHaveLength(2);

            expect(result.passRateTrend[0]).toMatchObject({
                runId: 'run-001',
                passRate: 90,
                totalTests: 10,
                passed: 9,
                failed: 1,
            });

            expect(result.passRateTrend[1].passRate).toBe(95);
        });

        test('should generate accurate failure trends', async () => {
            const executions = [
                createExecution('run-001', 90, 10, 0, 120000),
                createExecution('run-002', 95, 5, 0, 110000),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.failureTrend).toHaveLength(2);
            expect(result.failureTrend[0].failureRate).toBe(10);
            expect(result.failureTrend[1].failureRate).toBe(5);
        });

        test('should generate accurate flaky-test trends', async () => {
            const executions = [
                createExecution('run-001', 90, 10, 0, 120000),
                createExecution('run-002', 85, 10, 5, 130000, 10, 8, 1, 1),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.flakyTestTrend).toHaveLength(2);
            expect(result.flakyTestTrend[0].flakyRate).toBe(0);
            expect(result.flakyTestTrend[1].flakyRate).toBe(5);
            expect(result.flakyTestTrend[1].flakyTests).toBe(1);
        });

        test('should generate accurate execution-duration trends', async () => {
            const executions = [
                createExecution('run-001', 90, 10, 0, 120000),
                createExecution('run-002', 95, 5, 0, 110000),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.executionDurationTrend).toHaveLength(2);
            expect(result.executionDurationTrend[0].durationMs).toBe(120000);
            expect(result.executionDurationTrend[1].durationMs).toBe(110000);
        });

        test('should preserve chronological execution ordering', async () => {
            const executions = [
                createExecution(
                    'run-001',
                    90,
                    10,
                    0,
                    120000,
                    10,
                    9,
                    1,
                    0,
                    '2026-12-18T09:00:00.000Z',
                ),
                createExecution(
                    'run-002',
                    95,
                    5,
                    0,
                    110000,
                    10,
                    9,
                    1,
                    0,
                    '2026-12-18T10:00:00.000Z',
                ),
                createExecution(
                    'run-003',
                    85,
                    10,
                    5,
                    130000,
                    10,
                    8,
                    1,
                    1,
                    '2026-12-18T11:00:00.000Z',
                ),
            ];

            for (const execution of executions) {
                await saveExecution(execution);
            }

            const result = await historicalAnalytics.generateHistoricalAnalytics();

            expect(result.passRateTrend.map((item) => item.runId)).toEqual([
                'run-001',
                'run-002',
                'run-003',
            ]);
        });

        async function saveExecution(execution: HistoricalExecutionRecord): Promise<void> {
            const history = await historicalAnalytics.loadHistory();

            history.executions.push(execution);
            history.totalRuns = history.executions.length;

            await fs.mkdir(tempDirectory, { recursive: true });

            await fs.writeFile(
                path.join(tempDirectory, 'execution-history.json'),
                JSON.stringify(history, null, 2),
                'utf-8',
            );
        }
    },
);
