import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { test, expect } from '@playwright/test';

import {
    createPublicSelectionHistoryEntry,
    PublicSelectionHistoryStore,
} from '../../src/selection/PublicSelectionHistoryStore';

import { SelectionHistory } from '../../src/selection/SelectionHistory';

import type { PublicSelectionHistoryEntry } from '../../src/selection/PublicSelectionHistoryStore';

test.describe('Public Selection History Store', () => {
    let directory: string;

    test.beforeEach(async () => {
        directory = await mkdtemp(path.join(os.tmpdir(), 'public-selection-history-'));
    });

    test.afterEach(async () => {
        await rm(directory, {
            recursive: true,
            force: true,
        });
    });

    function createEntry(
        overrides: Partial<PublicSelectionHistoryEntry> = {},
    ): PublicSelectionHistoryEntry {
        return {
            runId: 'run-001',
            scope: 'api',
            timestamp: new Date().toISOString(),
            tests: [
                {
                    testId: 'test-001',
                    file: 'tests/api/posts.spec.ts',
                    project: 'chromium',
                    status: 'failed',
                    outcome: 'unexpected',
                    retry: 1,
                },
            ],
            ...overrides,
        };
    }

    test('should create a sanitized public history entry', () => {
        const entry = createPublicSelectionHistoryEntry(
            {
                endTime: '2026-12-24T10:00:00.000Z',
                tests: [
                    {
                        testId: 'test-001',
                        file: 'tests/api/posts.spec.ts',
                        project: 'chromium',
                        status: 'failed',
                        outcome: 'unexpected',
                        retry: 2,
                    },
                ],
            },
            'run-001',
            'api',
        );

        expect(entry).toEqual({
            runId: 'run-001',
            scope: 'api',
            timestamp: '2026-12-24T10:00:00.000Z',
            tests: [
                {
                    testId: 'test-001',
                    file: 'tests/api/posts.spec.ts',
                    project: 'chromium',
                    status: 'failed',
                    outcome: 'unexpected',
                    retry: 2,
                },
            ],
        });

        expect(Object.keys(entry.tests[0]).sort()).toEqual(
            ['file', 'outcome', 'project', 'retry', 'status', 'testId'].sort(),
        );
    });

    test('should normalize an absolute test path inside the project', () => {
        const absoluteFile = path.resolve('tests/api/posts.spec.ts');

        const entry = createPublicSelectionHistoryEntry(
            {
                endTime: new Date().toISOString(),
                tests: [
                    {
                        testId: 'test-001',
                        file: absoluteFile,
                        project: 'chromium',
                        status: 'passed',
                        outcome: 'expected',
                        retry: 0,
                    },
                ],
            },
            'run-002',
            'api',
        );

        expect(entry.tests[0].file).toBe('tests/api/posts.spec.ts');
    });

    test('should reject test paths outside the tests directory', () => {
        expect(() =>
            createPublicSelectionHistoryEntry(
                {
                    endTime: new Date().toISOString(),
                    tests: [
                        {
                            testId: 'test-001',
                            file: '../private/secret.spec.ts',
                            project: 'chromium',
                            status: 'failed',
                            outcome: 'unexpected',
                            retry: 0,
                        },
                    ],
                },
                'run-003',
                'api',
            ),
        ).toThrow('outside the allowed public history directory');
    });

    test('should return empty history when the history file does not exist', async () => {
        const store = new PublicSelectionHistoryStore(directory);

        await expect(store.load()).resolves.toEqual([]);
    });

    test('should persist and load public history entries', async () => {
        const store = new PublicSelectionHistoryStore(directory);
        const entry = createEntry();

        const result = await store.merge([entry]);
        const loaded = await store.load();

        expect(result).toEqual({
            added: 1,
            duplicates: 0,
            expired: 0,
            retained: 1,
        });

        expect(loaded).toEqual([entry]);
    });

    test('should exclude fields that are not part of the public schema', async () => {
        const store = new PublicSelectionHistoryStore(directory);

        const entry = createEntry();

        await store.merge([entry]);

        const content = await readFile(path.join(directory, 'history.json'), 'utf-8');
        const parsed = JSON.parse(content) as {
            entries: Array<{
                tests: Array<Record<string, unknown>>;
            }>;
        };

        expect(Object.keys(parsed.entries[0].tests[0]).sort()).toEqual(
            ['file', 'outcome', 'project', 'retry', 'status', 'testId'].sort(),
        );

        expect(content).not.toContain('stack');
        expect(content).not.toContain('attachments');
        expect(content).not.toContain('error');
        expect(content).not.toContain('titlePath');
    });

    test('should identify duplicate runs using scope and run ID', async () => {
        const store = new PublicSelectionHistoryStore(directory);

        const entry = createEntry();

        await store.merge([entry]);

        const result = await store.merge([
            entry,
            {
                ...entry,
                scope: 'ui-chromium',
            },
        ]);

        const loaded = await store.load();

        expect(result.added).toBe(1);
        expect(result.duplicates).toBe(1);
        expect(loaded).toHaveLength(2);
    });

    test('should retain the newest runs within the configured maximum', async () => {
        const store = new PublicSelectionHistoryStore(directory, {
            maxRuns: 2,
            maxAgeDays: 90,
        });

        const now = new Date('2026-12-24T12:00:00.000Z');

        const entries = [0, 1, 2].map((index) =>
            createEntry({
                runId: `run-${index}`,
                timestamp: new Date(now.getTime() - index * 60_000).toISOString(),
            }),
        );

        const result = await store.merge(entries, now);
        const loaded = await store.load();

        expect(result.retained).toBe(2);
        expect(result.expired).toBe(1);
        expect(loaded.map((entry) => entry.runId)).toEqual(['run-0', 'run-1']);
    });

    test('should remove entries older than the configured retention period', async () => {
        const store = new PublicSelectionHistoryStore(directory, {
            maxRuns: 100,
            maxAgeDays: 90,
        });

        const now = new Date('2026-12-24T12:00:00.000Z');

        const result = await store.merge(
            [
                createEntry({
                    runId: 'recent-run',
                    timestamp: '2026-12-20T10:00:00.000Z',
                }),
                createEntry({
                    runId: 'expired-run',
                    timestamp: '2026-09-01T10:00:00.000Z',
                }),
            ],
            now,
        );

        const loaded = await store.load();

        expect(result.retained).toBe(1);
        expect(result.expired).toBe(1);
        expect(loaded.map((entry) => entry.runId)).toEqual(['recent-run']);
    });

    test('should reject invalid public history entries', async () => {
        const store = new PublicSelectionHistoryStore(directory);

        const invalidEntry = createEntry({
            tests: [
                {
                    testId: 'test-001',
                    file: '../private/secret.spec.ts',
                    project: 'chromium',
                    status: 'failed',
                    outcome: 'unexpected',
                    retry: 0,
                },
            ],
        });

        await expect(store.merge([invalidEntry])).rejects.toThrow(
            'Invalid public selection history entry',
        );
    });

    test('should reject malformed history JSON', async () => {
        const store = new PublicSelectionHistoryStore(directory);

        const { writeFile, mkdir } = await import('node:fs/promises');

        await mkdir(directory, { recursive: true });
        await writeFile(path.join(directory, 'history.json'), '{invalid-json', 'utf-8');

        await expect(store.load()).rejects.toThrow();
    });

    test('should prefer public history over private persistent history', async () => {
        const publicDirectory = path.join(directory, 'public');
        const persistentDirectory = path.join(directory, 'persistent');

        const publicStore = new PublicSelectionHistoryStore(publicDirectory);

        await publicStore.merge([
            createEntry({
                runId: 'public-run',
                tests: [
                    {
                        testId: 'public-test',
                        file: 'tests/api/public.spec.ts',
                        project: 'chromium',
                        status: 'failed',
                        outcome: 'unexpected',
                        retry: 1,
                    },
                ],
            }),
        ]);

        const history = new SelectionHistory(undefined, persistentDirectory, publicDirectory);

        const risks = await history.getHistoricalRisks();

        expect(risks).toHaveLength(1);
        expect(risks[0].testId).toBe('public-test');
        expect(risks[0].failed).toBe(1);
        expect(risks[0].riskScore).toBe(60);
    });
});
