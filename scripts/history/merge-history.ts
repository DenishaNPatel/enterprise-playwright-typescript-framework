import { readdir, readFile } from 'node:fs/promises';

import path from 'node:path';

import { HistoryStore } from '../../src/history/HistoryStore';

import type { HistoryEntry } from '../../src/history/HistoryStoreTypes';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

async function main(): Promise<void> {
    const sourceDirectory = process.argv[2] ?? 'reports/history/runs';

    const scope = process.argv[3] ?? process.env.PUBLIC_METRICS_JOB ?? 'local';

    const destinationDirectory =
        process.argv[4] ?? process.env.PERSISTENT_HISTORY_DIRECTORY ?? 'reports/persistent-history';

    if (!scope.trim()) {
        throw new Error('History scope must not be empty.');
    }

    if (!destinationDirectory.trim()) {
        throw new Error('History destination must not be empty.');
    }

    const store = new HistoryStore(destinationDirectory);

    let files: string[];

    try {
        const entries = await readdir(sourceDirectory, {
            withFileTypes: true,
        });

        files = entries
            .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
            .map((entry) => entry.name)
            .sort();
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            console.warn('No execution history directory found.');

            return;
        }

        throw error;
    }

    const incoming: HistoryEntry[] = [];

    for (const file of files) {
        const content = await readFile(path.join(sourceDirectory, file), 'utf-8');

        const report = JSON.parse(content) as ExecutionReport & {
            runId?: string;
        };

        if (!Array.isArray(report.tests) || typeof report.endTime !== 'string') {
            throw new Error(`Invalid execution report: ${file}`);
        }

        incoming.push({
            runId: report.runId ?? file,
            scope,
            timestamp: report.endTime,
            report,
        });
    }

    const result = await store.merge(incoming);

    console.log('\n=== Persistent History Merge ===');

    console.log(`Source: ${sourceDirectory}`);
    console.log(`Scope: ${scope}`);
    console.log(`Destination: ${destinationDirectory}`);
    console.log(`Added: ${result.added}`);
    console.log(`Duplicates: ${result.duplicates}`);
    console.log(`Removed by retention: ${result.expired}`);
    console.log(`Retained: ${result.retained}`);
}

main().catch((error: unknown) => {
    console.error('History merge failed:', error);

    process.exitCode = 1;
});
