import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

import { HistoryStore } from '../history/HistoryStore';
import { PublicSelectionHistoryStore } from './PublicSelectionHistoryStore';

import type { TestExecutionRecord } from '../reporting/types/ReportTypes';
import type { HistoricalTestRisk } from './SelectionTypes';

import type { PublicSelectionTest } from './PublicSelectionHistoryStore';

interface ExecutionReportData {
    tests?: Array<TestExecutionRecord | PublicSelectionTest>;
}

const DEFAULT_HISTORY_DIRECTORY = 'reports/history/runs';
const DEFAULT_PERSISTENT_HISTORY_DIRECTORY = 'reports/persistent-history';
const DEFAULT_PUBLIC_HISTORY_DIRECTORY = 'reports/public-selection-history';
const LATEST_REPORT_PATH = 'reports/json/execution-report.json';

export class SelectionHistory {
    constructor(
        private readonly reportPath = DEFAULT_HISTORY_DIRECTORY,
        private readonly persistentHistoryDirectory = DEFAULT_PERSISTENT_HISTORY_DIRECTORY,
        private readonly publicHistoryDirectory = DEFAULT_PUBLIC_HISTORY_DIRECTORY,
    ) {}

    async getHistoricalRisks(): Promise<HistoricalTestRisk[]> {
        try {
            if (this.reportPath === DEFAULT_HISTORY_DIRECTORY) {
                // Prefer the minimal public history when it is available.
                const publicHistory = new PublicSelectionHistoryStore(this.publicHistoryDirectory);

                const publicEntries = await publicHistory.load();

                if (publicEntries.length > 0) {
                    return this.calculateRisks(
                        publicEntries.map((entry) => ({ tests: entry.tests })),
                    );
                }

                // Preserve compatibility with existing private/full history.
                const persistentHistory = new HistoryStore(this.persistentHistoryDirectory);

                const entries = await persistentHistory.load();

                if (entries.length > 0) {
                    return this.calculateRisks(entries.map((entry) => entry.report));
                }
            }

            const absolutePath = path.resolve(this.reportPath);
            const pathInfo = await this.getPathInfo(absolutePath);

            if (!pathInfo.exists) {
                if (this.reportPath !== DEFAULT_HISTORY_DIRECTORY) {
                    return [];
                }

                return this.calculateRisks(await this.readLatestReport());
            }

            const reportFiles = pathInfo.isDirectory
                ? await this.getJsonFiles(absolutePath)
                : [absolutePath];

            if (reportFiles.length === 0) {
                if (this.reportPath !== DEFAULT_HISTORY_DIRECTORY) {
                    return [];
                }

                return this.calculateRisks(await this.readLatestReport());
            }

            const reports = await Promise.all(reportFiles.map((file) => this.readReport(file)));

            return this.calculateRisks(reports);
        } catch (error) {
            throw new Error(
                `Failed to read selection history: ${
                    error instanceof Error ? error.message : String(error)
                }`,
                { cause: error },
            );
        }
    }

    private async getPathInfo(
        filePath: string,
    ): Promise<{ exists: boolean; isDirectory: boolean }> {
        try {
            const fileInfo = await stat(filePath);

            return {
                exists: true,
                isDirectory: fileInfo.isDirectory(),
            };
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return { exists: false, isDirectory: false };
            }

            throw error;
        }
    }

    private async getJsonFiles(directory: string): Promise<string[]> {
        const entries = await readdir(directory, {
            withFileTypes: true,
        });

        return entries
            .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'))
            .map((entry) => path.join(directory, entry.name))
            .sort();
    }

    private async readLatestReport(): Promise<ExecutionReportData[]> {
        const latestPath = path.resolve(LATEST_REPORT_PATH);

        try {
            return [await this.readReport(latestPath)];
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return [];
            }

            throw error;
        }
    }

    private async readReport(filePath: string): Promise<ExecutionReportData> {
        const content = await readFile(filePath, 'utf-8');
        const report = JSON.parse(content) as ExecutionReportData;

        if (!Array.isArray(report.tests)) {
            return { tests: [] };
        }

        return report;
    }

    private calculateRisks(reports: ExecutionReportData[]): HistoricalTestRisk[] {
        const records = new Map<string, HistoricalTestRisk>();

        for (const report of reports) {
            for (const test of report.tests ?? []) {
                const normalizedFile = test.file.replace(/\\/g, '/');

                const key = [test.project, normalizedFile, test.testId].join('::');

                const existing = records.get(key) ?? {
                    file: normalizedFile,
                    testId: test.testId,
                    project: test.project,
                    riskScore: 0,
                    failed: 0,
                    flaky: 0,
                    retries: 0,
                };

                if (test.status === 'failed' || test.status === 'timedOut') {
                    existing.failed++;
                }

                if (test.outcome === 'flaky') {
                    existing.flaky++;
                }

                existing.retries += test.retry;

                records.set(key, existing);
            }
        }

        return [...records.values()]
            .map((record) => ({
                ...record,
                riskScore: Math.min(
                    100,
                    record.failed * 50 + record.flaky * 30 + record.retries * 10,
                ),
            }))
            .sort(
                (left, right) =>
                    right.riskScore - left.riskScore || left.file.localeCompare(right.file),
            );
    }
}
