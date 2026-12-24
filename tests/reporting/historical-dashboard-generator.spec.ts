import { test, expect } from '@playwright/test';

import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { HistoricalDashboardGenerator } from '../../src/reporting/dashboard/HistoricalDashboardGenerator';

import type { HistoricalAnalyticsSummary } from '../../src/reporting/types/ReportTypes';

test.describe('HistoricalDashboardGenerator', () => {
    let tempDirectory: string;
    let outputDirectory: string;
    let templatePath: string;
    let assetsDirectory: string;

    const analytics: HistoricalAnalyticsSummary = {
        totalRuns: 2,
        averagePassRate: 92.5,
        averageFailureRate: 7.5,
        averageFlakyRate: 0,
        averageExecutionDurationMs: 60000,

        passRateTrend: [
            {
                runId: 'internal-run-001',
                executionDate: '2026-12-18T10:00:00.000Z',
                passRate: 90,
                totalTests: 10,
                passed: 9,
                failed: 1,
            },
            {
                runId: 'internal-run-002',
                executionDate: '2026-12-19T10:00:00.000Z',
                passRate: 95,
                totalTests: 20,
                passed: 19,
                failed: 1,
            },
        ],

        failureTrend: [
            {
                runId: 'internal-run-001',
                executionDate: '2026-12-18T10:00:00.000Z',
                failureRate: 10,
                failed: 1,
                totalTests: 10,
            },
            {
                runId: 'internal-run-002',
                executionDate: '2026-12-19T10:00:00.000Z',
                failureRate: 5,
                failed: 1,
                totalTests: 20,
            },
        ],

        flakyTestTrend: [
            {
                runId: 'internal-run-001',
                executionDate: '2026-12-18T10:00:00.000Z',
                flakyRate: 0,
                flakyTests: 0,
                totalTests: 10,
            },
            {
                runId: 'internal-run-002',
                executionDate: '2026-12-19T10:00:00.000Z',
                flakyRate: 0,
                flakyTests: 0,
                totalTests: 20,
            },
        ],

        executionDurationTrend: [
            {
                runId: 'internal-run-001',
                executionDate: '2026-12-18T10:00:00.000Z',
                durationMs: 50000,
                averageTestDurationMs: 5000,
            },
            {
                runId: 'internal-run-002',
                executionDate: '2026-12-19T10:00:00.000Z',
                durationMs: 70000,
                averageTestDurationMs: 3500,
            },
        ],
    };

    const createGenerator = (
        summary: HistoricalAnalyticsSummary = analytics,
    ): HistoricalDashboardGenerator => {
        return new HistoricalDashboardGenerator(
            {
                generateHistoricalAnalytics: async () => summary,
            },
            outputDirectory,
            templatePath,
            assetsDirectory,
        );
    };

    test.beforeEach(async () => {
        tempDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'historical-dashboard-'));

        outputDirectory = path.join(tempDirectory, 'output');
        templatePath = path.join(tempDirectory, 'template.html');
        assetsDirectory = path.join(tempDirectory, 'assets');

        await fs.mkdir(assetsDirectory, { recursive: true });

        await fs.writeFile(templatePath, '<html><body>Historical Dashboard</body></html>', 'utf-8');

        await fs.writeFile(
            path.join(assetsDirectory, 'dashboard.css'),
            'body { margin: 0; }',
            'utf-8',
        );

        await fs.writeFile(
            path.join(assetsDirectory, 'historical-dashboard.js'),
            'console.info("Historical dashboard loaded");',
            'utf-8',
        );
    });

    test.afterEach(async () => {
        await fs.rm(tempDirectory, {
            recursive: true,
            force: true,
        });
    });

    test('should generate dashboard HTML and JSON data', async () => {
        const generator = createGenerator();

        const dashboardPath = await generator.generate();

        expect(dashboardPath).toBe(path.join(outputDirectory, 'index.html'));

        const html = await fs.readFile(dashboardPath, 'utf-8');

        expect(html).toContain('Historical Dashboard');

        const jsonPath = path.join(outputDirectory, 'historical-dashboard-data.json');

        const dashboardData = JSON.parse(await fs.readFile(jsonPath, 'utf-8'));

        expect(dashboardData.totalRuns).toBe(2);
        expect(dashboardData.averagePassRate).toBe(92.5);

        expect(dashboardData.passRateTrend).toHaveLength(2);
        expect(dashboardData.failureTrend).toHaveLength(2);
        expect(dashboardData.flakyTestTrend).toHaveLength(2);
        expect(dashboardData.executionDurationTrend).toHaveLength(2);

        expect(JSON.stringify(dashboardData)).not.toContain('internal-run-001');
        expect(JSON.stringify(dashboardData)).not.toContain('internal-run-002');
    });

    test('should copy dashboard CSS and JavaScript assets', async () => {
        const generator = createGenerator();

        await generator.generate();

        const copiedCss = await fs.readFile(
            path.join(outputDirectory, 'assets', 'dashboard.css'),
            'utf-8',
        );

        const copiedJavaScript = await fs.readFile(
            path.join(outputDirectory, 'assets', 'historical-dashboard.js'),
            'utf-8',
        );

        expect(copiedCss).toContain('body');
        expect(copiedJavaScript).toContain('Historical dashboard loaded');
    });

    test('should generate a dashboard when history is empty', async () => {
        const emptyAnalytics: HistoricalAnalyticsSummary = {
            totalRuns: 0,
            averagePassRate: 0,
            averageFailureRate: 0,
            averageFlakyRate: 0,
            averageExecutionDurationMs: 0,
            passRateTrend: [],
            failureTrend: [],
            flakyTestTrend: [],
            executionDurationTrend: [],
        };

        const generator = createGenerator(emptyAnalytics);

        const dashboardPath = await generator.generate();

        expect(await fs.access(dashboardPath).then(() => true)).toBe(true);

        const dashboardData = JSON.parse(
            await fs.readFile(
                path.join(outputDirectory, 'historical-dashboard-data.json'),
                'utf-8',
            ),
        );

        expect(dashboardData.totalRuns).toBe(0);
        expect(dashboardData.passRateTrend).toEqual([]);
        expect(dashboardData.failureTrend).toEqual([]);
        expect(dashboardData.flakyTestTrend).toEqual([]);
        expect(dashboardData.executionDurationTrend).toEqual([]);
    });

    test('should fail when the dashboard template is missing', async () => {
        await fs.rm(templatePath);

        const generator = createGenerator();

        await expect(generator.generate()).rejects.toMatchObject({
            code: 'ENOENT',
        });
    });

    test('should fail when a required dashboard asset is missing', async () => {
        await fs.rm(path.join(assetsDirectory, 'dashboard.css'));

        const generator = createGenerator();

        await expect(generator.generate()).rejects.toMatchObject({
            code: 'ENOENT',
        });
    });
});
