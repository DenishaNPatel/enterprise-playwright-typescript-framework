import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';

import path from 'node:path';

import type { ExecutionReport } from '../reporting/types/ReportTypes';

import { HistoryStore } from '../history/HistoryStore';

import type { FlakinessAnalysis, TestStabilityObservation } from './FlakinessTypes';

import { FlakinessDetector } from './FlakinessDetector';

interface StoredExecutionReport {
    runId: string;
    scope?: string;
    report: ExecutionReport;
}

export class FlakinessHistory {
    private readonly detector = new FlakinessDetector();

    private readonly persistentHistory?: HistoryStore;

    constructor(
        private readonly runsDirectory = 'reports/history/runs',
        private readonly outputDirectory = 'reports/flakiness',
        persistentHistoryDirectory?: string,
    ) {
        const isDefaultRunsDirectory =
            path.resolve(runsDirectory) === path.resolve('reports/history/runs');

        const historyDirectory =
            persistentHistoryDirectory ??
            (isDefaultRunsDirectory ? 'reports/persistent-history' : undefined);

        if (historyDirectory) {
            this.persistentHistory = new HistoryStore(historyDirectory);
        }
    }

    private async loadLegacyReports(): Promise<StoredExecutionReport[]> {
        let files: string[];

        try {
            const entries = await readdir(this.runsDirectory, {
                withFileTypes: true,
            });

            files = entries
                .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
                .map((entry) => entry.name)
                .sort();
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return [];
            }

            throw error;
        }

        const reports: StoredExecutionReport[] = [];

        for (const file of files) {
            const content = await readFile(path.join(this.runsDirectory, file), 'utf-8');

            const report = JSON.parse(content) as ExecutionReport & {
                runId?: string;
            };

            if (!Array.isArray(report.tests) || typeof report.endTime !== 'string') {
                throw new Error(`Invalid execution report: ${file}`);
            }

            reports.push({
                runId: report.runId ?? file,
                report,
            });
        }

        return reports;
    }

    private async loadPersistentReports(): Promise<StoredExecutionReport[]> {
        if (!this.persistentHistory) {
            return [];
        }

        const entries = await this.persistentHistory.load();

        return entries.map((entry) => {
            if (!Array.isArray(entry.report.tests) || typeof entry.report.endTime !== 'string') {
                throw new Error(
                    `Invalid persistent execution report: ${entry.scope}/${entry.runId}`,
                );
            }

            return {
                runId: entry.runId,
                scope: entry.scope,
                report: entry.report,
            };
        });
    }

    async loadObservations(): Promise<TestStabilityObservation[]> {
        const [legacyReports, persistentReports] = await Promise.all([
            this.loadLegacyReports(),
            this.loadPersistentReports(),
        ]);

        const legacyByRunId = new Map<string, StoredExecutionReport>();

        for (const report of legacyReports) {
            legacyByRunId.set(report.runId, report);
        }

        const persistentByScopeAndRunId = new Map<string, StoredExecutionReport>();

        for (const report of persistentReports) {
            const key = JSON.stringify([report.scope, report.runId]);

            persistentByScopeAndRunId.set(key, report);

            // Persistent history takes precedence over legacy history.
            legacyByRunId.delete(report.runId);
        }

        const reports = [...legacyByRunId.values(), ...persistentByScopeAndRunId.values()].sort(
            (a, b) => Date.parse(a.report.endTime) - Date.parse(b.report.endTime),
        );

        const observations: TestStabilityObservation[] = [];

        for (const storedReport of reports) {
            observations.push(
                ...this.detector.extractObservations(
                    storedReport.report.tests,
                    storedReport.runId,
                    storedReport.report.endTime,
                ),
            );
        }

        return observations;
    }

    async generate(): Promise<FlakinessAnalysis> {
        const observations = await this.loadObservations();

        return this.detector.analyze(observations);
    }

    async saveReport(): Promise<string> {
        const analysis = await this.generate();

        await mkdir(this.outputDirectory, {
            recursive: true,
        });

        const outputPath = path.join(this.outputDirectory, 'flakiness-report.json');

        await writeFile(outputPath, JSON.stringify(analysis, null, 2), 'utf-8');

        return outputPath;
    }
}
