import type { HistoricalAnalyticsSummary, HistoricalDashboardData } from '../types/ReportTypes';

export class HistoricalDashboardBuilder {
    build(analytics: HistoricalAnalyticsSummary): HistoricalDashboardData {
        return {
            totalRuns: analytics.totalRuns,

            averagePassRate: analytics.averagePassRate,

            averageFailureRate: analytics.averageFailureRate,

            averageFlakyRate: analytics.averageFlakyRate,

            averageExecutionDurationMs: analytics.averageExecutionDurationMs,

            passRateTrend: analytics.passRateTrend,

            failureTrend: analytics.failureTrend,

            flakyTestTrend: analytics.flakyTestTrend,

            executionDurationTrend: analytics.executionDurationTrend,

            generatedAt: new Date().toISOString(),
        };
    }
}

export const historicalDashboardBuilder = new HistoricalDashboardBuilder();
