import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { createPublicSelectionHistoryEntry } from '../../src/selection/PublicSelectionHistoryStore';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

async function main(): Promise<void> {
    const reportPath = process.env.REPORT_JSON_PATH ?? 'reports/json/execution-report.json';

    const outputDirectory =
        process.env.PUBLIC_SELECTION_HISTORY_DIRECTORY ?? 'reports/public-selection-history';

    const scope = process.env.PUBLIC_METRICS_JOB ?? 'local';

    const runId = process.env.GITHUB_RUN_ID
        ? `${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT ?? '1'}`
        : `local-${Date.now()}`;

    if (!scope.trim()) {
        throw new Error('Public selection history scope cannot be empty.');
    }

    const content = await readFile(reportPath, 'utf-8');
    const report = JSON.parse(content) as ExecutionReport;

    const entry = createPublicSelectionHistoryEntry(report, runId, scope);

    await mkdir(outputDirectory, { recursive: true });

    const outputPath = path.join(outputDirectory, 'selection-history.json');

    await writeFile(outputPath, JSON.stringify(entry, null, 2), 'utf-8');

    console.log('[Public Selection History] Sanitized history generated.');
    console.log(`Scope: ${scope}`);
    console.log(`Tests: ${entry.tests.length}`);
    console.log(`Output: ${outputPath}`);
}

main().catch((error: unknown) => {
    console.error('[Public Selection History] Generation failed:', error);
    process.exitCode = 1;
});
