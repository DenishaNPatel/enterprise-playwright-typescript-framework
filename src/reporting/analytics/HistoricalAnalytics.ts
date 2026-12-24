import { mkdir, readFile, writeFile } from 'node:fs/promises';

import path from 'node:path';

import type {
    ExecutionHistory,
    ExecutionReport,
    HistoricalExecutionRecord,
    HistoricalAnalyticsSummary,
    PassRateTrend,
    FailureTrend,
    FlakyTestTrend,
    ExecutionDurationTrend,
} from '../types/ReportTypes';

import { HistoryStore } from '../../history/HistoryStore';

export class HistoricalAnalytics {
    private readonly historyDirectory: string;
    private readonly runsDirectory: string;
    private readonly historyFilePath: string;
    private readonly persistentHistory: HistoryStore;
    private readonly persistentHistoryDirectory: string;

    constructor(
        historyDirectory = 'reports/history',
        persistentHistoryDirectory = 'reports/persistent-history',
    ) {
        this.historyDirectory = path.resolve(historyDirectory);

        this.runsDirectory = path.join(this.historyDirectory, 'runs');

        this.historyFilePath = path.join(this.historyDirectory, 'execution-history.json');

        this.persistentHistoryDirectory = path.resolve(persistentHistoryDirectory);

        this.persistentHistory = new HistoryStore(this.persistentHistoryDirectory);
    }

    private generateRunId(): string {
        const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '');
        const uniqueSuffix = `${process.pid}-${Date.now()}`;

        return `execution-${timestamp}-${uniqueSuffix}`;
    }

    private createExecutionRecord(
        report: ExecutionReport,
        runId: string,
        reportPath: string,
    ): HistoricalExecutionRecord {
        return {
            runId,
            framework: report.framework,
            reportVersion: report.reportVersion,
            startTime: report.startTime,
            endTime: report.endTime,
            durationMs: report.durationMs,
            overallStatus: report.overallStatus,
            summary: report.summary,
            analytics: report.analytics,
            evidenceSummary: report.evidenceSummary,
            reportPath,
            recordedAt: new Date().toISOString(),
        };
    }

    private createEmptyHistory(): ExecutionHistory {
        return {
            historyVersion: '1.0',
            totalRuns: 0,
            lastUpdated: new Date().toISOString(),
            executions: [],
        };
    }

    async loadHistory(): Promise<ExecutionHistory> {
        try {
            const content = await readFile(this.historyFilePath, 'utf-8');

            return JSON.parse(content) as ExecutionHistory;
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return this.createEmptyHistory();
            }

            throw new Error(
                `Failed to load execution history: ${
                    error instanceof Error ? error.message : String(error)
                }`,
                { cause: error },
            );
        }
    }

    async recordExecution(report: ExecutionReport): Promise<HistoricalExecutionRecord> {
        await mkdir(this.runsDirectory, { recursive: true });

        const runId = this.generateRunId();
        const reportFileName = `${runId}.json`;
        const reportPath = path.join(this.runsDirectory, reportFileName);
        const relativeReportPath = path.relative(process.cwd(), reportPath).replace(/\\/g, '/');

        const executionRecord = this.createExecutionRecord(report, runId, relativeReportPath);

        await writeFile(
            reportPath,
            JSON.stringify(
                {
                    ...report,
                    runId,
                    recordedAt: executionRecord.recordedAt,
                },
                null,
                2,
            ),
            'utf-8',
        );

        const history = await this.loadHistory();
        history.executions.push(executionRecord);
        history.totalRuns = history.executions.length;
        history.lastUpdated = new Date().toISOString();

        await writeFile(this.historyFilePath, JSON.stringify(history, null, 2), 'utf-8');

        return executionRecord;
    }

    private async loadPersistentExecutions(): Promise<
        {
            scope: string;
            execution: HistoricalExecutionRecord;
        }[]
    > {
        const entries = await this.persistentHistory.load();

        return entries.map((entry) => {
            const report = entry.report;

            return {
                scope: entry.scope,

                execution: {
                    runId: entry.runId,
                    framework: report.framework,
                    reportVersion: report.reportVersion,
                    startTime: report.startTime,
                    endTime: report.endTime,
                    durationMs: report.durationMs,
                    overallStatus: report.overallStatus,
                    summary: report.summary,
                    analytics: report.analytics,
                    evidenceSummary: report.evidenceSummary,

                    reportPath: path
                        .relative(
                            process.cwd(),
                            path.join(this.persistentHistoryDirectory, 'history.json'),
                        )
                        .replace(/\\/g, '/'),

                    recordedAt: entry.timestamp,
                },
            };
        });
    }

    async getExecutionHistory(): Promise<HistoricalExecutionRecord[]> {
        const legacyHistory = await this.loadHistory();

        const persistentExecutions = await this.loadPersistentExecutions();

        const legacyByRunId = new Map<string, HistoricalExecutionRecord>();

        for (const execution of legacyHistory.executions) {
            legacyByRunId.set(execution.runId, execution);
        }

        const persistentByScopeAndRunId = new Map<string, HistoricalExecutionRecord>();

        for (const { scope, execution } of persistentExecutions) {
            const key = JSON.stringify([scope, execution.runId]);

            persistentByScopeAndRunId.set(key, execution);

            // Persistent history takes precedence over legacy history.
            legacyByRunId.delete(execution.runId);
        }

        return [...legacyByRunId.values(), ...persistentByScopeAndRunId.values()].sort(
            (a, b) => Date.parse(a.endTime) - Date.parse(b.endTime),
        );
    }
    async getLatestExecutions(limit = 10): Promise<HistoricalExecutionRecord[]> {
        if (!Number.isInteger(limit) || limit < 0) {
            throw new Error('Execution history limit must be a non-negative integer.');
        }

        const history = await this.getExecutionHistory();

        return history.slice().reverse().slice(0, limit);
    }

    private buildPassRateTrend(executions: HistoricalExecutionRecord[]): PassRateTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            passRate: execution.analytics.passRate,
            totalTests: execution.summary.totalTests,
            passed: execution.summary.passed,
            failed: execution.summary.failed,
        }));
    }

    private buildFailureTrend(executions: HistoricalExecutionRecord[]): FailureTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            failureRate: execution.analytics.failureRate,
            failed: execution.summary.failed,
            totalTests: execution.summary.totalTests,
        }));
    }

    private buildFlakyTestTrend(executions: HistoricalExecutionRecord[]): FlakyTestTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            flakyRate: execution.analytics.flakyRate,
            flakyTests: execution.summary.flaky,
            totalTests: execution.summary.totalTests,
        }));
    }

    private buildExecutionDurationTrend(
        executions: HistoricalExecutionRecord[],
    ): ExecutionDurationTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            durationMs: execution.durationMs,
            averageTestDurationMs: execution.analytics.averageTestDurationMs,
        }));
    }

    async generateHistoricalAnalytics(): Promise<HistoricalAnalyticsSummary> {
        const executions = await this.getExecutionHistory();
        const totalRuns = executions.length;

        if (totalRuns === 0) {
            return {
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
        }

        const average = (values: number[]): number =>
            values.reduce((sum, value) => sum + value, 0) / values.length;

        return {
            totalRuns,
            averagePassRate: average(executions.map((item) => item.analytics.passRate)),
            averageFailureRate: average(executions.map((item) => item.analytics.failureRate)),
            averageFlakyRate: average(executions.map((item) => item.analytics.flakyRate)),
            averageExecutionDurationMs: average(executions.map((item) => item.durationMs)),
            passRateTrend: this.buildPassRateTrend(executions),
            failureTrend: this.buildFailureTrend(executions),
            flakyTestTrend: this.buildFlakyTestTrend(executions),
            executionDurationTrend: this.buildExecutionDurationTrend(executions),
        };
    }
}

export const historicalAnalytics = new HistoricalAnalytics();
