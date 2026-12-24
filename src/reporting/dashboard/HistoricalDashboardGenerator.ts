import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';

import path from 'node:path';

import type { HistoricalAnalytics } from '../analytics/HistoricalAnalytics';
import type { HistoricalDashboardData } from '../types/ReportTypes';

import { historicalAnalytics } from '../analytics/HistoricalAnalytics';
import { historicalDashboardBuilder } from './HistoricalDashboardBuilder';

export class HistoricalDashboardGenerator {
    constructor(
        private readonly analytics: Pick<
            HistoricalAnalytics,
            'generateHistoricalAnalytics'
        > = historicalAnalytics,
        private readonly outputDirectory = path.resolve('reports/history/html'),
        private readonly templatePath = path.resolve(
            'src/reporting/dashboard/templates/historical-dashboard.html',
        ),
        private readonly assetsDirectory = path.resolve('src/reporting/dashboard/assets'),
    ) {}

    async generate(): Promise<string> {
        await mkdir(this.outputDirectory, { recursive: true });

        const analytics = await this.analytics.generateHistoricalAnalytics();

        const dashboardData: HistoricalDashboardData = historicalDashboardBuilder.build(analytics);

        await writeFile(
            path.join(this.outputDirectory, 'historical-dashboard-data.json'),
            JSON.stringify(dashboardData, null, 2),
            'utf-8',
        );

        const template = await readFile(this.templatePath, 'utf-8');

        await writeFile(path.join(this.outputDirectory, 'index.html'), template, 'utf-8');

        const assetsOutputDirectory = path.join(this.outputDirectory, 'assets');

        await mkdir(assetsOutputDirectory, { recursive: true });

        await Promise.all([
            copyFile(
                path.join(this.assetsDirectory, 'dashboard.css'),
                path.join(assetsOutputDirectory, 'dashboard.css'),
            ),
            copyFile(
                path.join(this.assetsDirectory, 'historical-dashboard.js'),
                path.join(assetsOutputDirectory, 'historical-dashboard.js'),
            ),
        ]);

        return path.join(this.outputDirectory, 'index.html');
    }
}

export const historicalDashboardGenerator = new HistoricalDashboardGenerator();
