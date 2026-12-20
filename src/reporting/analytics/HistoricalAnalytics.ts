import { mkdir, readFile, writeFile } from 'node:fs/promises';

import path from 'node:path';

import type {
    ExecutionHistory,
    ExecutionReport,
    HistoricalExecutionRecord,
} from '../types/ReportTypes';

import type {
    HistoricalAnalyticsSummary,
    PassRateTrend,
    FailureTrend,
    FlakyTestTrend,
    ExecutionDurationTrend,
} from '../types/ReportTypes';

export class HistoricalAnalytics {
    private readonly historyDirectory: string;
    private readonly runsDirectory: string;
    private readonly historyFilePath: string;

    constructor(historyDirectory = 'reports/history') {
        this.historyDirectory = path.resolve(historyDirectory);

        this.runsDirectory = path.join(this.historyDirectory, 'runs');

        this.historyFilePath = path.join(this.historyDirectory, 'execution-history.json');
    }

    /**
     * Generates a unique ID for each execution.
     */
    private generateRunId(): string {
        const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '');

        const uniqueSuffix = `${process.pid}-${Date.now()}`;

        return `execution-${timestamp}-${uniqueSuffix}`;
    }

    /**
     * Creates an individual historical execution record.
     */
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

    /**
     * Creates an empty history index.
     */
    private createEmptyHistory(): ExecutionHistory {
        return {
            historyVersion: '1.0',
            totalRuns: 0,
            lastUpdated: new Date().toISOString(),
            executions: [],
        };
    }

    /**
     * Loads existing historical execution data.
     */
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
                {
                    cause: error,
                },
            );
        }
    }

    /**
     * Saves one execution report and updates the history index.
     */
    async recordExecution(report: ExecutionReport): Promise<HistoricalExecutionRecord> {
        await mkdir(this.runsDirectory, {
            recursive: true,
        });

        const runId = this.generateRunId();

        const reportFileName = `${runId}.json`;

        const reportPath = path.join(this.runsDirectory, reportFileName);

        const relativeReportPath = path.relative(process.cwd(), reportPath).replace(/\\/g, '/');

        const executionRecord = this.createExecutionRecord(report, runId, relativeReportPath);

        // Store the complete execution report.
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

        // Update historical index.
        const history = await this.loadHistory();

        history.executions.push(executionRecord);

        history.totalRuns = history.executions.length;

        history.lastUpdated = new Date().toISOString();

        await writeFile(this.historyFilePath, JSON.stringify(history, null, 2), 'utf-8');

        return executionRecord;
    }

    /**
     * Returns all historical execution records.
     */
    async getExecutionHistory(): Promise<HistoricalExecutionRecord[]> {
        const history = await this.loadHistory();

        return history.executions;
    }

    /**
     * Returns the latest execution records.
     */
    async getLatestExecutions(limit = 10): Promise<HistoricalExecutionRecord[]> {
        if (!Number.isInteger(limit) || limit < 0) {
            throw new Error('Execution history limit must be a non-negative integer.');
        }

        const history = await this.loadHistory();

        return history.executions.slice().reverse().slice(0, limit);
    }

    /**
     * Generates historical pass-rate trends.
     */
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

    /**
     * Generates historical failure trends.
     */
    private buildFailureTrend(executions: HistoricalExecutionRecord[]): FailureTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            failureRate: execution.analytics.failureRate,
            failed: execution.summary.failed,
            totalTests: execution.summary.totalTests,
        }));
    }

    /**
     * Generates historical flaky-test trends.
     */
    private buildFlakyTestTrend(executions: HistoricalExecutionRecord[]): FlakyTestTrend[] {
        return executions.map((execution) => ({
            runId: execution.runId,
            executionDate: execution.endTime,
            flakyRate: execution.analytics.flakyRate,
            flakyTests: execution.summary.flaky,
            totalTests: execution.summary.totalTests,
        }));
    }

    /**
     * Generates historical execution-duration trends.
     */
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

    /**
     * Generates aggregated historical analytics.
     */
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

            averagePassRate: average(executions.map((execution) => execution.analytics.passRate)),

            averageFailureRate: average(
                executions.map((execution) => execution.analytics.failureRate),
            ),

            averageFlakyRate: average(executions.map((execution) => execution.analytics.flakyRate)),

            averageExecutionDurationMs: average(
                executions.map((execution) => execution.durationMs),
            ),

            passRateTrend: this.buildPassRateTrend(executions),

            failureTrend: this.buildFailureTrend(executions),

            flakyTestTrend: this.buildFlakyTestTrend(executions),

            executionDurationTrend: this.buildExecutionDurationTrend(executions),
        };
    }
}

export const historicalAnalytics = new HistoricalAnalytics();
