import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { PublicSelectionHistoryStore } from '../../src/selection/PublicSelectionHistoryStore';

import type { PublicSelectionHistoryEntry } from '../../src/selection/PublicSelectionHistoryStore';

async function findHistoryFiles(directory: string): Promise<string[]> {
    const files: string[] = [];

    let entries;

    try {
        entries = await readdir(directory, { withFileTypes: true });
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            return files;
        }

        throw error;
    }

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...(await findHistoryFiles(fullPath)));
        } else if (entry.isFile() && entry.name === 'selection-history.json') {
            files.push(fullPath);
        }
    }

    return files;
}

async function main(): Promise<void> {
    const sourceDirectory = process.argv[2] ?? 'reports/downloaded-selection-history';

    const destinationDirectory = process.argv[3] ?? 'reports/public-selection-history';

    const files = await findHistoryFiles(sourceDirectory);

    if (files.length === 0) {
        throw new Error(`No selection-history.json files found under ${sourceDirectory}.`);
    }

    const incoming: PublicSelectionHistoryEntry[] = [];

    for (const file of files) {
        const content = await readFile(file, 'utf-8');
        const entry: unknown = JSON.parse(content);

        if (!entry || typeof entry !== 'object') {
            throw new Error(`Invalid public selection history file: ${file}`);
        }

        incoming.push(entry as PublicSelectionHistoryEntry);
    }

    const store = new PublicSelectionHistoryStore(destinationDirectory);
    const result = await store.merge(incoming);

    console.log('\n=== Public Selection History Merge ===');
    console.log(`Source files: ${files.length}`);
    console.log(`Added: ${result.added}`);
    console.log(`Duplicates: ${result.duplicates}`);
    console.log(`Expired: ${result.expired}`);
    console.log(`Retained: ${result.retained}`);
}

main().catch((error: unknown) => {
    console.error('Public selection history merge failed:', error);
    process.exitCode = 1;
});
