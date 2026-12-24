import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { TestExecutionStatus, TestOutcome } from '../reporting/types/ReportTypes';

export interface PublicSelectionTest {
    testId: string;
    file: string;
    project: string;
    status: TestExecutionStatus;
    outcome: TestOutcome;
    retry: number;
}

export interface PublicSelectionHistoryEntry {
    runId: string;
    scope: string;
    timestamp: string;
    tests: PublicSelectionTest[];
}

interface PublicSelectionHistoryData {
    version: 1;
    entries: PublicSelectionHistoryEntry[];
}

const DEFAULT_RETENTION = {
    maxRuns: 100,
    maxAgeDays: 90,
};

const VALID_STATUSES: TestExecutionStatus[] = [
    'passed',
    'failed',
    'timedOut',
    'skipped',
    'interrupted',
];

const VALID_OUTCOMES: TestOutcome[] = ['expected', 'unexpected', 'flaky', 'skipped'];

export class PublicSelectionHistoryStore {
    private readonly filePath: string;

    constructor(
        private readonly directory = 'reports/public-selection-history',
        private readonly retention = DEFAULT_RETENTION,
    ) {
        this.filePath = path.join(directory, 'history.json');
    }

    private isValidTest(value: unknown): value is PublicSelectionTest {
        if (!value || typeof value !== 'object') {
            return false;
        }

        const test = value as Record<string, unknown>;

        return (
            typeof test.testId === 'string' &&
            test.testId.length > 0 &&
            typeof test.file === 'string' &&
            test.file.startsWith('tests/') &&
            !test.file.includes('..') &&
            typeof test.project === 'string' &&
            test.project.length > 0 &&
            VALID_STATUSES.includes(test.status as TestExecutionStatus) &&
            VALID_OUTCOMES.includes(test.outcome as TestOutcome) &&
            Number.isInteger(test.retry) &&
            (test.retry as number) >= 0
        );
    }

    private isValidEntry(value: unknown): value is PublicSelectionHistoryEntry {
        if (!value || typeof value !== 'object') {
            return false;
        }

        const entry = value as Record<string, unknown>;

        return (
            typeof entry.runId === 'string' &&
            entry.runId.length > 0 &&
            typeof entry.scope === 'string' &&
            entry.scope.length > 0 &&
            typeof entry.timestamp === 'string' &&
            !Number.isNaN(Date.parse(entry.timestamp)) &&
            Array.isArray(entry.tests) &&
            entry.tests.every((test) => this.isValidTest(test))
        );
    }

    async load(): Promise<PublicSelectionHistoryEntry[]> {
        let content: string;

        try {
            content = await readFile(this.filePath, 'utf-8');
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return [];
            }

            throw error;
        }

        const parsed: unknown = JSON.parse(content);

        if (!parsed || typeof parsed !== 'object') {
            throw new Error('Invalid public selection history format.');
        }

        const data = parsed as Record<string, unknown>;

        if (
            data.version !== 1 ||
            !Array.isArray(data.entries) ||
            !data.entries.every((entry) => this.isValidEntry(entry))
        ) {
            throw new Error('Public selection history failed validation.');
        }

        return data.entries as PublicSelectionHistoryEntry[];
    }

    async merge(
        incoming: PublicSelectionHistoryEntry[],
        now = new Date(),
    ): Promise<{ added: number; duplicates: number; expired: number; retained: number }> {
        for (const entry of incoming) {
            if (!this.isValidEntry(entry)) {
                throw new Error('Invalid public selection history entry.');
            }
        }

        const existing = await this.load();
        const entries = new Map<string, PublicSelectionHistoryEntry>();

        for (const entry of [...existing, ...incoming]) {
            const key = `${entry.scope}::${entry.runId}`;

            if (!entries.has(key)) {
                entries.set(key, entry);
            }
        }

        const combined = [...entries.values()].sort(
            (left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp),
        );

        const cutoff = now.getTime() - this.retention.maxAgeDays * 24 * 60 * 60 * 1000;

        const withinAge = combined.filter((entry) => Date.parse(entry.timestamp) >= cutoff);

        const retained = withinAge.slice(0, this.retention.maxRuns);

        const previousKeys = new Set(existing.map((entry) => `${entry.scope}::${entry.runId}`));

        const added = incoming.filter(
            (entry) => !previousKeys.has(`${entry.scope}::${entry.runId}`),
        ).length;

        const duplicates = incoming.length - added;

        await mkdir(this.directory, { recursive: true });

        const data: PublicSelectionHistoryData = {
            version: 1,
            entries: retained,
        };

        await writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf-8');

        return {
            added,
            duplicates,
            expired: combined.length - retained.length,
            retained: retained.length,
        };
    }
}

/**
 * Projects a full execution report into the minimal public selection format.
 * Absolute paths and paths outside the tests directory are rejected.
 */
export function createPublicSelectionHistoryEntry(
    report: {
        endTime?: string;
        tests?: Array<{
            testId: string;
            file: string;
            project: string;
            status: TestExecutionStatus;
            outcome: TestOutcome;
            retry: number;
        }>;
    },
    runId: string,
    scope: string,
): PublicSelectionHistoryEntry {
    if (
        typeof report.endTime !== 'string' ||
        Number.isNaN(Date.parse(report.endTime)) ||
        !Array.isArray(report.tests)
    ) {
        throw new Error('Invalid execution report for public selection history.');
    }

    const tests: PublicSelectionTest[] = report.tests.map((test) => {
        const rawFile = test.file.replace(/\\/g, '/');

        const relativeFile =
            path.isAbsolute(test.file) || path.win32.isAbsolute(test.file)
                ? path.relative(process.cwd(), test.file).replace(/\\/g, '/')
                : path.posix.normalize(rawFile.replace(/^\.\/+/, ''));

        if (
            !relativeFile.startsWith('tests/') ||
            relativeFile.startsWith('../') ||
            relativeFile.includes('/../')
        ) {
            throw new Error(
                `Test file is outside the allowed public history directory: ${relativeFile}`,
            );
        }

        return {
            testId: test.testId,
            file: relativeFile,
            project: test.project,
            status: test.status,
            outcome: test.outcome,
            retry: test.retry,
        };
    });

    return {
        runId,
        scope,
        timestamp: report.endTime,
        tests,
    };
}
