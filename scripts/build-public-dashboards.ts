import { mkdir, readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';

import {
    buildPublicDashboard,
    buildPublicHistoricalDashboard,
    mergePublicHistory,
    sanitizePublicMetrics,
    writePublicHistory,
    type PublicMetricsRecord,
} from '../src/reporting/analytics/PublicMetrics';

const incomingDirectory = path.resolve('incoming-metrics');
const previousHistoryPath = path.resolve('public-history/history.json');
const siteDirectory = path.resolve('site');

const templateDirectory = path.resolve('src/reporting/dashboard/templates');
const assetsDirectory = path.resolve('src/reporting/dashboard/assets');

async function loadIncomingMetrics(): Promise<PublicMetricsRecord[]> {
    let files: string[];

    try {
        files = (await readdir(incomingDirectory)).filter((file) => file.endsWith('.json'));
    } catch {
        throw new Error('Incoming public metrics directory is missing.');
    }

    const records: PublicMetricsRecord[] = [];

    for (const file of files) {
        const content = await readFile(path.join(incomingDirectory, file), 'utf-8');
        records.push(sanitizePublicMetrics(JSON.parse(content) as unknown));
    }

    if (records.length === 0) {
        throw new Error('No sanitized metrics artifacts were downloaded.');
    }

    return records;
}

async function loadPreviousHistory(): Promise<PublicMetricsRecord[]> {
    try {
        const content = await readFile(previousHistoryPath, 'utf-8');
        const parsed = JSON.parse(content) as {
            schemaVersion?: number;
            records?: unknown[];
        };

        if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.records)) {
            throw new Error('Stored public history has an unsupported format.');
        }

        return parsed.records.map((record) => sanitizePublicMetrics(record));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return [];
        }

        throw error;
    }
}

async function copyDashboardAssets(targetDirectory: string, javascriptFile: string): Promise<void> {
    const outputAssets = path.join(targetDirectory, 'assets');

    await mkdir(outputAssets, { recursive: true });

    await Promise.all([
        copyFile(
            path.join(assetsDirectory, 'dashboard.css'),
            path.join(outputAssets, 'dashboard.css'),
        ),
        copyFile(
            path.join(assetsDirectory, javascriptFile),
            path.join(outputAssets, javascriptFile),
        ),
    ]);
}

async function build(): Promise<void> {
    const incoming = await loadIncomingMetrics();
    const requiredJobs = ['api', 'ui-chromium', 'ui-firefox', 'ui-webkit', 'integration'];

    const receivedJobs = new Set(incoming.map((record) => record.job));

    const missingJobs = requiredJobs.filter((job) => !receivedJobs.has(job));

    if (missingJobs.length > 0) {
        throw new Error(`Missing required public metrics: ${missingJobs.join(', ')}`);
    }

    const runKeys = new Set(
        incoming.map((record) => `${record.workflowRunId}-${record.workflowRunAttempt}`),
    );

    if (runKeys.size !== 1 || incoming.length !== requiredJobs.length) {
        throw new Error('Unexpected or duplicate public metrics records.');
    }
    const previous = await loadPreviousHistory();

    const records = mergePublicHistory(previous, incoming);

    await mkdir(siteDirectory, { recursive: true });

    const currentDashboard = buildPublicDashboard(incoming);
    const historicalDashboard = buildPublicHistoricalDashboard(records);

    await writeFile(
        path.join(siteDirectory, 'dashboard-data.json'),
        JSON.stringify(currentDashboard, null, 2),
        'utf-8',
    );

    const historicalDirectory = path.join(siteDirectory, 'historical');
    await mkdir(historicalDirectory, { recursive: true });

    await writeFile(
        path.join(historicalDirectory, 'historical-dashboard-data.json'),
        JSON.stringify(historicalDashboard, null, 2),
        'utf-8',
    );

    await writePublicHistory(path.join(siteDirectory, 'public-history.json'), records);

    await Promise.all([
        copyFile(
            path.join(templateDirectory, 'dashboard.html'),
            path.join(siteDirectory, 'index.html'),
        ),
        copyFile(
            path.join(templateDirectory, 'historical-dashboard.html'),
            path.join(historicalDirectory, 'index.html'),
        ),
        copyDashboardAssets(siteDirectory, 'dashboard.js'),
        copyDashboardAssets(historicalDirectory, 'historical-dashboard.js'),
    ]);

    console.log(`[Pages] Public metrics records: ${records.length}`);
    console.log(`[Pages] Historical workflow runs: ${historicalDashboard.totalRuns}`);
    console.log(`[Pages] Site generated at: ${siteDirectory}`);
}

build().catch((error: unknown) => {
    console.error('[Pages] Public dashboard generation failed:', error);
    process.exitCode = 1;
});
