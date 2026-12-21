import type { HistoricalAnalyticsSummary, HistoricalDashboardData } from '../types/ReportTypes';

export class HistoricalDashboardBuilder {
    build(analytics: HistoricalAnalyticsSummary): HistoricalDashboardData {
        return {
            totalRuns: analytics.totalRuns,

            averagePassRate: analytics.averagePassRate,

            averageFailureRate: analytics.averageFailureRate,

            averageFlakyRate: analytics.averageFlakyRate,

            averageExecutionDurationMs: analytics.averageExecutionDurationMs,

            passRateTrend: analytics.passRateTrend.map(({ runId: _runId, ...trend }) => trend),

            failureTrend: analytics.failureTrend.map(({ runId: _runId, ...trend }) => trend),

            flakyTestTrend: analytics.flakyTestTrend.map(({ runId: _runId, ...trend }) => trend),

            executionDurationTrend: analytics.executionDurationTrend.map(
                ({ runId: _runId, ...trend }) => trend,
            ),
            generatedAt: new Date().toISOString(),
        };
    }
}

export const historicalDashboardBuilder = new HistoricalDashboardBuilder();
