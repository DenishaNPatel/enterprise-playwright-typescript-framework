import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';

import os from 'node:os';
import path from 'node:path';

import { test, expect } from '@playwright/test';

import { FlakinessHistory } from '../../src/flakiness/FlakinessHistory';

test.describe('Flakiness History', () => {
    let directory: string;

    test.beforeEach(async () => {
        directory = await mkdtemp(path.join(os.tmpdir(), 'flakiness-history-'));
    });

    test.afterEach(async () => {
        await rm(directory, { recursive: true, force: true });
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

        const report = JSON.parse(await readFile(outputPath, 'utf-8')) as { totalTests: number };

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
});
