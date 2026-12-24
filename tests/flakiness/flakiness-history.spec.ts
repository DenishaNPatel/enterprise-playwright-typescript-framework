import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';

import os from 'node:os';

import path from 'node:path';

import { test, expect } from '@playwright/test';

import { FlakinessHistory } from '../../src/flakiness/FlakinessHistory';

import { HistoryStore } from '../../src/history/HistoryStore';

import type { HistoryEntry } from '../../src/history/HistoryStoreTypes';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

const createReport = (
    timestamp: string,
    outcome: 'expected' | 'flaky' = 'expected',
): ExecutionReport => ({
    framework: 'enterprise-playwright-framework',
    reportVersion: '1.0.0',

    startTime: timestamp,
    endTime: timestamp,
    durationMs: 100,

    overallStatus: 'passed',

    summary: {
        totalTests: 1,
        passed: 1,
        failed: 0,
        skipped: 0,
        flaky: outcome === 'flaky' ? 1 : 0,
        interrupted: 0,
        totalAttempts: 1,
        totalRetries: 0,
    },

    analytics: {
        passRate: 100,
        failureRate: 0,
        flakyRate: outcome === 'flaky' ? 100 : 0,

        averageTestDurationMs: 100,
        totalTestExecutionDurationMs: 100,
        totalRetries: 0,

        statusDistribution: {
            passed: 1,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
        },

        projectMetrics: [],
        slowestTests: [],
    },

    tests: [
        {
            testId: 'test-001',
            title: 'Login',
            titlePath: ['UI', 'Authentication', 'Login'],
            file: 'tests/ui/login.spec.ts',
            line: 10,
            column: 5,

            project: 'chromium',

            status: 'passed',
            outcome,

            retry: 0,
            durationMs: 100,
            startTime: timestamp,

            errors: [],
            attachments: [],
            annotations: [],
        },
    ],
});

const createEntry = (runId: string, scope: string, report: ExecutionReport): HistoryEntry => ({
    runId,
    scope,
    timestamp: report.endTime,
    report,
});

test.describe('Flakiness History', () => {
    let directory: string;

    test.beforeEach(async () => {
        directory = await mkdtemp(path.join(os.tmpdir(), 'flakiness-history-'));
    });

    test.afterEach(async () => {
        await rm(directory, {
            recursive: true,
            force: true,
        });
    });

    test('should handle missing historical reports', async () => {
        const history = new FlakinessHistory(path.join(directory, 'missing'));

        await expect(history.loadObservations()).resolves.toEqual([]);
    });

    test('should generate an empty stability report', async () => {
        const history = new FlakinessHistory(
            path.join(directory, 'missing'),
            path.join(directory, 'output'),
        );

        const outputPath = await history.saveReport();

        const report = JSON.parse(await readFile(outputPath, 'utf-8')) as {
            totalTests: number;
        };

        expect(report.totalTests).toBe(0);
    });

    test('should reject malformed historical reports', async () => {
        await writeFile(path.join(directory, 'invalid.json'), '{invalid-json', 'utf-8');

        const history = new FlakinessHistory(directory);

        await expect(history.loadObservations()).rejects.toThrow();
    });

    test('should aggregate historical execution reports', async () => {
        await writeFile(
            path.join(directory, 'run-001.json'),
            JSON.stringify({
                runId: 'run-001',
                endTime: '2026-01-01T00:00:00.000Z',
                tests: [
                    {
                        testId: 'test-001',
                        title: 'Login',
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

        const history = new FlakinessHistory(directory);

        const analysis = await history.generate();

        expect(analysis.totalTests).toBe(1);

        expect(analysis.metrics[0].flakyRuns).toBe(1);
    });

    test('should retain the same run ID across different scopes', async () => {
        const persistentDirectory = path.join(directory, 'persistent');

        const store = new HistoryStore(persistentDirectory);

        const timestamp = new Date().toISOString();

        const report = createReport(timestamp);

        await store.merge([
            createEntry('run-001', 'api', report),
            createEntry('run-001', 'ui-chromium', report),
            createEntry('run-001', 'ui-firefox', report),
        ]);

        const history = new FlakinessHistory(
            path.join(directory, 'legacy'),
            path.join(directory, 'output'),
            persistentDirectory,
        );

        const observations = await history.loadObservations();

        expect(observations).toHaveLength(3);

        const analysis = await history.generate();

        expect(analysis.totalTests).toBe(1);

        expect(analysis.metrics[0].totalRuns).toBe(3);
    });

    test('should prefer persistent history over duplicate legacy reports', async () => {
        const legacyDirectory = path.join(directory, 'legacy');

        const persistentDirectory = path.join(directory, 'persistent');

        const { mkdir } = await import('node:fs/promises');

        await mkdir(legacyDirectory, {
            recursive: true,
        });

        const timestamp = new Date().toISOString();

        const legacyReport = createReport(timestamp, 'expected');

        const persistentReport = createReport(timestamp, 'flaky');

        await writeFile(
            path.join(legacyDirectory, 'run-001.json'),
            JSON.stringify({
                ...legacyReport,
                runId: 'run-001',
            }),
            'utf-8',
        );

        const store = new HistoryStore(persistentDirectory);

        await store.merge([createEntry('run-001', 'ui-chromium', persistentReport)]);

        const history = new FlakinessHistory(
            legacyDirectory,
            path.join(directory, 'output'),
            persistentDirectory,
        );

        const observations = await history.loadObservations();

        expect(observations).toHaveLength(1);

        expect(observations[0].outcome).toBe('flaky');

        const analysis = await history.generate();

        expect(analysis.metrics[0].totalRuns).toBe(1);

        expect(analysis.metrics[0].flakyRuns).toBe(1);
    });

    test('should retain legacy runs absent from persistent history', async () => {
        const legacyDirectory = path.join(directory, 'legacy');

        const persistentDirectory = path.join(directory, 'persistent');

        const { mkdir } = await import('node:fs/promises');

        await mkdir(legacyDirectory, {
            recursive: true,
        });

        const timestamp = new Date().toISOString();

        const report = createReport(timestamp);

        await writeFile(
            path.join(legacyDirectory, 'legacy-run.json'),
            JSON.stringify({
                ...report,
                runId: 'legacy-run',
            }),
            'utf-8',
        );

        const store = new HistoryStore(persistentDirectory);

        await store.merge([createEntry('persistent-run', 'api', report)]);

        const history = new FlakinessHistory(
            legacyDirectory,
            path.join(directory, 'output'),
            persistentDirectory,
        );

        const observations = await history.loadObservations();

        expect(observations).toHaveLength(2);

        expect(observations.map((item) => item.runId)).toEqual(
            expect.arrayContaining(['legacy-run', 'persistent-run']),
        );
    });
});
