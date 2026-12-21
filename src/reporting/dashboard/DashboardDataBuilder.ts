import path from 'node:path';

import type {
    DashboardData,
    DashboardFailureData,
    DashboardProjectData,
    DashboardSlowTest,
    ExecutionReport,
} from '../types/ReportTypes';

export class DashboardDataBuilder {
    build(report: ExecutionReport): DashboardData {
        return {
            framework: report.framework,
            reportVersion: report.reportVersion,
            overallStatus: report.overallStatus,
            startTime: report.startTime,
            endTime: report.endTime,
            durationMs: report.durationMs,

            kpis: this.buildKpis(report),

            statusDistribution: {
                labels: ['Passed', 'Failed', 'Skipped', 'Flaky', 'Interrupted'],
                values: [
                    report.analytics.statusDistribution.passed,
                    report.analytics.statusDistribution.failed,
                    report.analytics.statusDistribution.skipped,
                    report.analytics.statusDistribution.flaky,
                    report.analytics.statusDistribution.interrupted,
                ],
            },

            projectMetrics: this.buildProjectMetrics(report),

            failureCategories: this.buildFailureCategories(report),

            slowestTests: this.buildSlowestTests(report),

            evidenceSummary: {
                totalEvidence: report.evidenceSummary?.totalEvidence ?? 0,
                available: report.evidenceSummary?.available ?? 0,
                missing: report.evidenceSummary?.missing ?? 0,
                unavailable: report.evidenceSummary?.unavailable ?? 0,
            },

            generatedAt: new Date().toISOString(),
        };
    }

    private buildKpis(report: ExecutionReport) {
        const { summary, analytics } = report;

        return [
            { label: 'Total Tests', value: summary.totalTests },
            { label: 'Passed', value: summary.passed },
            { label: 'Failed', value: summary.failed },
            { label: 'Skipped', value: summary.skipped },
            { label: 'Flaky', value: summary.flaky },
            {
                label: 'Pass Rate',
                value: analytics.passRate,
                percentage: analytics.passRate,
            },
            {
                label: 'Failure Rate',
                value: analytics.failureRate,
                percentage: analytics.failureRate,
            },
            { label: 'Total Retries', value: analytics.totalRetries },
        ];
    }

    private buildProjectMetrics(report: ExecutionReport): DashboardProjectData[] {
        return report.analytics.projectMetrics.map((project) => ({
            project: project.project,
            totalTests: project.totalTests,
            passed: project.passed,
            failed: project.failed,
            skipped: project.skipped,
            flaky: project.flaky,
            passRate: project.passRate,
            averageDurationMs: project.averageDurationMs,
        }));
    }

    private buildFailureCategories(report: ExecutionReport): DashboardFailureData[] {
        const categoryCounts = new Map<string, number>();

        for (const test of report.tests) {
            if (test.status !== 'failed' && test.status !== 'timedOut') {
                continue;
            }

            const category = test.failureAnalysis?.category ?? 'unknown';

            categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
        }

        return Array.from(categoryCounts.entries())
            .map(([category, count]) => ({
                category,
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }

    private buildSlowestTests(report: ExecutionReport): DashboardSlowTest[] {
        return report.analytics.slowestTests.map((test) => ({
            title: test.title,
            file: this.sanitizeFilePath(test.file),
            project: test.project,
            durationMs: test.durationMs,
        }));
    }

    /**
     * Converts test file paths into safe repository-relative paths.
     * Paths outside the current working directory are not exposed.
     */
    private sanitizeFilePath(filePath: string): string {
        const absolutePath = path.resolve(filePath);
        const relativePath = path.relative(process.cwd(), absolutePath);

        if (
            relativePath === '' ||
            relativePath === '..' ||
            relativePath.startsWith(`..${path.sep}`) ||
            path.isAbsolute(relativePath)
        ) {
            return path.basename(filePath);
        }

        return relativePath.split(path.sep).join('/');
    }
}

export const dashboardDataBuilder = new DashboardDataBuilder();
