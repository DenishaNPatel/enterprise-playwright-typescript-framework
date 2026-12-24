import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { test, expect } from '@playwright/test';

import { SelectionHistory } from '../../src/selection/SelectionHistory';

import { HistoryStore } from '../../src/history/HistoryStore';

test.describe('Selection History', () => {
    let directory: string;

    test.beforeEach(async () => {
        directory = await mkdtemp(path.join(os.tmpdir(), 'selection-history-'));
    });

    test.afterEach(async () => {
        await rm(directory, {
            recursive: true,
            force: true,
        });
    });

    test('should calculate risk from failed, flaky and retried tests', async () => {
        const reportPath = path.join(directory, 'report.json');

        await writeFile(
            reportPath,
            JSON.stringify({
                tests: [
                    {
                        testId: 'test-1',
                        file: 'tests/api/posts.spec.ts',
                        project: 'chromium',
                        status: 'failed',
                        outcome: 'unexpected',
                        retry: 2,
                    },
                    {
                        testId: 'test-2',
                        file: 'tests/ui/login.spec.ts',
                        project: 'chromium',
                        status: 'passed',
                        outcome: 'flaky',
                        retry: 1,
                    },
                ],
            }),
            'utf-8',
        );

        const history = new SelectionHistory(reportPath);
        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(2);

        expect(risks[0].riskScore).toBe(70);
        expect(risks[1].riskScore).toBe(40);
    });

    test('should aggregate risks across historical run files', async () => {
        const runsDirectory = path.join(directory, 'runs');

        await mkdir(runsDirectory, {
            recursive: true,
        });

        await writeFile(
            path.join(runsDirectory, 'run-001.json'),
            JSON.stringify({
                tests: [
                    {
                        testId: 'test-1',
                        file: 'tests/api/posts.spec.ts',
                        project: 'chromium',
                        status: 'failed',
                        outcome: 'unexpected',
                        retry: 1,
                    },
                ],
            }),
            'utf-8',
        );

        await writeFile(
            path.join(runsDirectory, 'run-002.json'),
            JSON.stringify({
                tests: [
                    {
                        testId: 'test-1',
                        file: 'tests/api/posts.spec.ts',
                        project: 'chromium',
                        status: 'passed',
                        outcome: 'flaky',
                        retry: 1,
                    },
                ],
            }),
            'utf-8',
        );

        const history = new SelectionHistory(runsDirectory);
        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(1);
        expect(risks[0].failed).toBe(1);
        expect(risks[0].flaky).toBe(1);
        expect(risks[0].retries).toBe(2);
        expect(risks[0].riskScore).toBe(100);
    });

    test('should return empty history when report does not exist', async () => {
        const history = new SelectionHistory(path.join(directory, 'missing.json'));

        await expect(history.getHistoricalRisks()).resolves.toEqual([]);
    });

    test('should return empty history for an empty history directory', async () => {
        const runsDirectory = path.join(directory, 'empty-runs');

        await mkdir(runsDirectory, {
            recursive: true,
        });

        const history = new SelectionHistory(runsDirectory);

        await expect(history.getHistoricalRisks()).resolves.toEqual([]);
    });

    test('should reject malformed historical JSON', async () => {
        const reportPath = path.join(directory, 'invalid.json');

        await writeFile(reportPath, '{invalid-json', 'utf-8');

        const history = new SelectionHistory(reportPath);

        await expect(history.getHistoricalRisks()).rejects.toThrow(
            'Failed to read selection history',
        );
    });

    test('should prioritize persistent history over local history', async () => {
        const persistentDirectory = path.join(directory, 'persistent');

        const store = new HistoryStore(persistentDirectory);

        await store.merge([
            {
                runId: 'persistent-run-001',
                scope: 'api',
                timestamp: new Date().toISOString(),
                report: {
                    endTime: new Date().toISOString(),
                    tests: [
                        {
                            testId: 'persistent-test',
                            file: 'tests/api/posts.spec.ts',
                            project: 'chromium',
                            status: 'failed',
                            outcome: 'unexpected',
                            retry: 1,
                        },
                    ],
                } as never,
            },
        ]);

        const history = new SelectionHistory(undefined, persistentDirectory);

        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(1);
        expect(risks[0].testId).toBe('persistent-test');
        expect(risks[0].failed).toBe(1);
        expect(risks[0].retries).toBe(1);
        expect(risks[0].riskScore).toBe(60);
    });

    test('should keep explicit history paths independent', async () => {
        const reportPath = path.join(directory, 'explicit.json');

        await writeFile(
            reportPath,
            JSON.stringify({
                tests: [
                    {
                        testId: 'explicit-test',
                        file: 'tests/ui/login.spec.ts',
                        project: 'chromium',
                        status: 'passed',
                        outcome: 'flaky',
                        retry: 1,
                    },
                ],
            }),
            'utf-8',
        );

        const history = new SelectionHistory(reportPath, path.join(directory, 'persistent'));

        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(1);
        expect(risks[0].testId).toBe('explicit-test');
        expect(risks[0].riskScore).toBe(40);
    });

    test('should aggregate persistent risks across scoped runs', async () => {
        const persistentDirectory = path.join(directory, 'persistent');
        const store = new HistoryStore(persistentDirectory);

        const timestamp = new Date().toISOString();

        await store.merge([
            {
                runId: 'run-001',
                scope: 'api',
                timestamp,
                report: {
                    endTime: timestamp,
                    tests: [
                        {
                            testId: 'test-1',
                            file: 'tests/api/posts.spec.ts',
                            project: 'chromium',
                            status: 'failed',
                            outcome: 'unexpected',
                            retry: 1,
                        },
                    ],
                } as never,
            },
            {
                runId: 'run-002',
                scope: 'api',
                timestamp,
                report: {
                    endTime: timestamp,
                    tests: [
                        {
                            testId: 'test-1',
                            file: 'tests/api/posts.spec.ts',
                            project: 'chromium',
                            status: 'passed',
                            outcome: 'flaky',
                            retry: 1,
                        },
                    ],
                } as never,
            },
        ]);

        const history = new SelectionHistory(undefined, persistentDirectory);

        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(1);
        expect(risks[0].failed).toBe(1);
        expect(risks[0].flaky).toBe(1);
        expect(risks[0].retries).toBe(2);
        expect(risks[0].riskScore).toBe(100);
    });
});
