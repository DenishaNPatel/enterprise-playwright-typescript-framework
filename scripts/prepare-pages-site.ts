import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const siteDirectory = path.resolve('site');

const dashboardSource = path.resolve('reports/html');
const historicalSource = path.resolve('reports/history/html');

async function preparePagesSite(): Promise<void> {
    await rm(siteDirectory, { recursive: true, force: true });

    await mkdir(siteDirectory, { recursive: true });

    await cp(dashboardSource, siteDirectory, { recursive: true });

    await cp(historicalSource, path.join(siteDirectory, 'historical'), {
        recursive: true,
    });

    console.log('[Pages] Static dashboard site prepared.');
    console.log(`[Pages] Output: ${siteDirectory}`);
}

preparePagesSite().catch((error: unknown) => {
    console.error('[Pages] Failed to prepare deployment site:', error);
    process.exitCode = 1;
});
