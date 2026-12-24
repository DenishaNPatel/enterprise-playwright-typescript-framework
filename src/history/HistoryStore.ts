import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

import path from 'node:path';

import type { HistoryEntry, HistoryMergeResult, HistoryRetentionPolicy } from './HistoryStoreTypes';

import { DEFAULT_HISTORY_RETENTION } from './HistoryStoreTypes';

export class HistoryStore {
    constructor(
        private readonly directory = 'reports/persistent-history',
        private readonly policy: HistoryRetentionPolicy = DEFAULT_HISTORY_RETENTION,
    ) {
        if (
            !Number.isInteger(policy.maxRuns) ||
            policy.maxRuns < 1 ||
            !Number.isFinite(policy.maxAgeDays) ||
            policy.maxAgeDays <= 0
        ) {
            throw new Error('Invalid history retention policy.');
        }
    }

    private get storePath(): string {
        return path.join(this.directory, 'history.json');
    }

    private isValidEntry(value: unknown): value is HistoryEntry {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) {
            return false;
        }

        const entry = value as Record<string, unknown>;

        if (
            typeof entry.runId !== 'string' ||
            entry.runId.trim().length === 0 ||
            typeof entry.scope !== 'string' ||
            entry.scope.trim().length === 0 ||
            typeof entry.timestamp !== 'string' ||
            !Number.isFinite(Date.parse(entry.timestamp))
        ) {
            return false;
        }

        if (
            typeof entry.report !== 'object' ||
            entry.report === null ||
            Array.isArray(entry.report)
        ) {
            return false;
        }

        const report = entry.report as Record<string, unknown>;

        return (
            typeof report.endTime === 'string' &&
            Number.isFinite(Date.parse(report.endTime)) &&
            Array.isArray(report.tests)
        );
    }

    private validateEntry(value: unknown): asserts value is HistoryEntry {
        if (!this.isValidEntry(value)) {
            throw new Error('Invalid history entry.');
        }
    }

    async load(): Promise<HistoryEntry[]> {
        let content: string;

        try {
            content = await readFile(this.storePath, 'utf-8');
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return [];
            }

            throw error;
        }

        let parsed: unknown;

        try {
            parsed = JSON.parse(content);
        } catch (error) {
            throw new Error(
                `Failed to parse persistent history: ${
                    error instanceof Error ? error.message : String(error)
                }`,
                { cause: error },
            );
        }

        if (!Array.isArray(parsed)) {
            throw new Error('Invalid persistent history format.');
        }

        for (const entry of parsed) {
            this.validateEntry(entry);
        }

        return parsed;
    }

    private getKey(entry: HistoryEntry): string {
        return JSON.stringify([entry.scope, entry.runId]);
    }

    async merge(incoming: HistoryEntry[], now = new Date()): Promise<HistoryMergeResult> {
        if (!Number.isFinite(now.getTime())) {
            throw new Error('Invalid history merge timestamp.');
        }

        const existing = await this.load();

        const entries = new Map<string, HistoryEntry>();

        for (const entry of existing) {
            entries.set(this.getKey(entry), entry);
        }

        let added = 0;
        let duplicates = 0;

        for (const entry of incoming) {
            this.validateEntry(entry);

            const key = this.getKey(entry);

            if (entries.has(key)) {
                duplicates++;
                continue;
            }

            entries.set(key, entry);
            added++;
        }

        const cutoff = now.getTime() - this.policy.maxAgeDays * 24 * 60 * 60 * 1000;

        const all = [...entries.values()];

        const retained = all
            .filter((entry) => Date.parse(entry.timestamp) >= cutoff)
            .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
            .slice(0, this.policy.maxRuns);

        await mkdir(this.directory, { recursive: true });

        await writeFile(this.storePath, JSON.stringify(retained, null, 2), 'utf-8');

        return {
            added,
            duplicates,
            expired: all.length - retained.length,
            retained: retained.length,
        };
    }

    async exportReports(directory: string): Promise<void> {
        const entries = await this.load();

        await mkdir(directory, { recursive: true });

        for (const entry of entries) {
            const filename = Buffer.from(this.getKey(entry)).toString('base64url');

            await writeFile(
                path.join(directory, `${filename}.json`),
                JSON.stringify(entry.report, null, 2),
                'utf-8',
            );
        }
    }

    async exists(): Promise<boolean> {
        try {
            const files = await readdir(this.directory);

            return files.includes('history.json');
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return false;
            }

            throw error;
        }
    }
}
