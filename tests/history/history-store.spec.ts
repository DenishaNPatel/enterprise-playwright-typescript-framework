import * as fs from 'node:fs/promises';

import { mkdtemp, rm } from 'node:fs/promises';

import os from 'node:os';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { HistoryStore } from '../../src/history/HistoryStore';

import type { HistoryEntry } from '../../src/history/HistoryStoreTypes';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

const createEntry = (
    runId: string,
    timestamp = new Date().toISOString(),
    scope = 'test',
): HistoryEntry => {
    const report: ExecutionReport = {
        framework: 'enterprise-playwright-framework',
        reportVersion: '1.0.0',

        startTime: timestamp,
        endTime: timestamp,
        durationMs: 0,

        overallStatus: 'passed',

        summary: {
            totalTests: 0,
            passed: 0,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
            totalAttempts: 0,
            totalRetries: 0,
        },

        analytics: {
            passRate: 0,
            failureRate: 0,
            flakyRate: 0,

            averageTestDurationMs: 0,
            totalTestExecutionDurationMs: 0,
            totalRetries: 0,

            statusDistribution: {
                passed: 0,
                failed: 0,
                skipped: 0,
                flaky: 0,
                interrupted: 0,
            },

            projectMetrics: [],
            slowestTests: [],
        },

        tests: [],
    };

    return {
        runId,
        scope,
        timestamp,
        report,
    };
};

test.describe('Persistent History Store', () => {
    let directory: string;

    test.beforeEach(async () => {
        directory = await mkdtemp(path.join(os.tmpdir(), 'playwright-history-'));
    });

    test.afterEach(async () => {
        await rm(directory, {
            recursive: true,
            force: true,
        });
    });

    test('should return empty history initially', async () => {
        const store = new HistoryStore(directory);

        expect(await store.load()).toEqual([]);
        expect(await store.exists()).toBeFalsy();
    });

    test('should persist execution history', async () => {
        const store = new HistoryStore(directory);

        const result = await store.merge([createEntry('run-1')]);

        expect(result.added).toBe(1);
        expect(result.retained).toBe(1);

        const restored = new HistoryStore(directory);

        expect(await restored.load()).toHaveLength(1);
    });

    test('should prevent duplicate runs', async () => {
        const store = new HistoryStore(directory);

        const entry = createEntry('run-1');

        await store.merge([entry]);

        const result = await store.merge([entry]);

        expect(result.added).toBe(0);
        expect(result.duplicates).toBe(1);
        expect(result.retained).toBe(1);
    });

    test('should retain different scopes for the same run', async () => {
        const store = new HistoryStore(directory);

        const timestamp = new Date().toISOString();

        const result = await store.merge([
            createEntry('run-1', timestamp, 'api'),
            createEntry('run-1', timestamp, 'ui-chromium'),
            createEntry('run-1', timestamp, 'ui-firefox'),
        ]);

        expect(result.added).toBe(3);
        expect(result.retained).toBe(3);
    });

    test('should enforce maximum run retention', async () => {
        const store = new HistoryStore(directory, {
            maxRuns: 2,
            maxAgeDays: 90,
        });

        const now = new Date();

        const result = await store.merge(
            [
                createEntry('run-1', new Date(now.getTime() - 3000).toISOString(), 'api'),
                createEntry('run-2', new Date(now.getTime() - 2000).toISOString(), 'api'),
                createEntry('run-3', new Date(now.getTime() - 1000).toISOString(), 'api'),
            ],
            now,
        );

        expect(result.retained).toBe(2);
        expect(result.expired).toBe(1);

        const entries = await store.load();

        expect(entries.map((entry) => entry.runId)).toEqual(['run-3', 'run-2']);
    });

    test('should remove expired history', async () => {
        const store = new HistoryStore(directory, {
            maxRuns: 100,
            maxAgeDays: 30,
        });

        const now = new Date();

        const old = new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000);

        const result = await store.merge(
            [
                createEntry('old-run', old.toISOString(), 'api'),
                createEntry('new-run', now.toISOString(), 'api'),
            ],
            now,
        );

        expect(result.retained).toBe(1);
        expect(result.expired).toBe(1);

        const entries = await store.load();

        expect(entries[0].runId).toBe('new-run');
    });

    test('should reject invalid retention policies', () => {
        expect(
            () =>
                new HistoryStore(directory, {
                    maxRuns: 0,
                    maxAgeDays: 90,
                }),
        ).toThrow('Invalid history retention policy.');
    });

    test('should reject malformed persisted history entries', async () => {
        const store = new HistoryStore(directory);

        await fs.writeFile(
            path.join(directory, 'history.json'),
            JSON.stringify([
                {
                    runId: 'run-1',
                    scope: 'api',
                    timestamp: new Date().toISOString(),
                    report: {},
                },
            ]),
            'utf-8',
        );

        await expect(store.load()).rejects.toThrow('Invalid history entry.');
    });

    test('should reject a non-array persistent history file', async () => {
        const store = new HistoryStore(directory);

        await fs.writeFile(
            path.join(directory, 'history.json'),
            JSON.stringify({ records: [] }),
            'utf-8',
        );

        await expect(store.load()).rejects.toThrow('Invalid persistent history format.');
    });

    test('should reject malformed JSON without overwriting the existing file', async () => {
        const store = new HistoryStore(directory);
        const invalidContent = '{"invalid":';

        await fs.writeFile(path.join(directory, 'history.json'), invalidContent, 'utf-8');

        await expect(store.load()).rejects.toThrow('Failed to parse persistent history:');

        expect(await fs.readFile(path.join(directory, 'history.json'), 'utf-8')).toBe(
            invalidContent,
        );
    });

    test('should reject invalid incoming history entries', async () => {
        const store = new HistoryStore(directory);

        const invalidEntry = {
            ...createEntry('run-1'),
            timestamp: 'not-a-date',
        };

        await expect(store.merge([invalidEntry])).rejects.toThrow('Invalid history entry.');

        expect(await store.load()).toHaveLength(0);
    });

    test('should retain entries exactly on the age cutoff boundary', async () => {
        const maxAgeDays = 30;

        const store = new HistoryStore(directory, {
            maxRuns: 100,
            maxAgeDays,
        });

        const now = new Date('2026-12-24T12:00:00.000Z');
        const cutoff = new Date(now.getTime() - maxAgeDays * 24 * 60 * 60 * 1000);

        const result = await store.merge(
            [
                createEntry('cutoff-run', cutoff.toISOString(), 'api'),
                createEntry('expired-run', new Date(cutoff.getTime() - 1).toISOString(), 'api'),
            ],
            now,
        );

        expect(result.added).toBe(2);
        expect(result.expired).toBe(1);
        expect(result.retained).toBe(1);

        const entries = await store.load();

        expect(entries.map((entry) => entry.runId)).toEqual(['cutoff-run']);
    });

    test('should reject an invalid merge timestamp', async () => {
        const store = new HistoryStore(directory);

        await expect(store.merge([createEntry('run-1')], new Date(Number.NaN))).rejects.toThrow(
            'Invalid history merge timestamp.',
        );
    });
});
