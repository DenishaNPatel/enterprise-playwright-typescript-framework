import type { Suite } from '@playwright/test/reporter';

import type {
    ExecutionAnalytics,
    ProjectExecutionMetrics,
    SlowTestMetric,
} from './types/ReportTypes';

interface MutableProjectMetrics {
    project: string;
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    interrupted: number;
    totalDurationMs: number;
}

export class ExecutionMetrics {
    /**
     * Calculate metrics using final test outcomes.
     * Every test is counted once, regardless of retries.
     */
    generate(suite: Suite): ExecutionAnalytics {
        const tests = suite.allTests();

        const totalTests = tests.length;

        const statusDistribution = {
            passed: 0,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
        };

        const projectMap = new Map<string, MutableProjectMetrics>();

        const slowestTests: SlowTestMetric[] = [];

        let totalTestExecutionDurationMs = 0;
        let totalRetries = 0;

        for (const test of tests) {
            const outcome = test.outcome();

            const lastResult = test.results[test.results.length - 1];

            const project = test.parent.project()?.name ?? 'unknown';

            const durationMs = lastResult?.duration ?? 0;

            const attemptCount = test.results.length;

            totalRetries += Math.max(0, attemptCount - 1);

            totalTestExecutionDurationMs += durationMs;

            const projectMetrics = this.getOrCreateProjectMetrics(projectMap, project);

            projectMetrics.totalTests++;
            projectMetrics.totalDurationMs += durationMs;

            if (lastResult?.status === 'interrupted') {
                statusDistribution.interrupted++;
                projectMetrics.interrupted++;
                continue;
            }

            switch (outcome) {
                case 'expected':
                    statusDistribution.passed++;
                    projectMetrics.passed++;
                    break;

                case 'unexpected':
                    statusDistribution.failed++;
                    projectMetrics.failed++;
                    break;

                case 'flaky':
                    statusDistribution.flaky++;
                    projectMetrics.flaky++;
                    break;

                case 'skipped':
                    statusDistribution.skipped++;
                    projectMetrics.skipped++;
                    break;
            }

            slowestTests.push({
                testId: test.id,
                title: test.title,
                file: test.location.file,
                project,
                durationMs,
            });
        }

        const denominator = totalTests || 1;

        const passRate = this.calculatePercentage(statusDistribution.passed, denominator);

        const failureRate = this.calculatePercentage(statusDistribution.failed, denominator);

        const flakyRate = this.calculatePercentage(statusDistribution.flaky, denominator);

        const averageTestDurationMs =
            totalTests > 0 ? totalTestExecutionDurationMs / totalTests : 0;

        const projectMetrics = this.calculateProjectMetrics(projectMap);

        const sortedSlowTests = slowestTests
            .sort((a, b) => b.durationMs - a.durationMs)
            .slice(0, 10);

        return {
            passRate,
            failureRate,
            flakyRate,
            averageTestDurationMs,
            totalTestExecutionDurationMs,
            totalRetries,
            statusDistribution,
            projectMetrics,
            slowestTests: sortedSlowTests,
        };
    }

    /**
     * Get an existing project metrics entry
     * or initialize a new one.
     */
    private getOrCreateProjectMetrics(
        projectMap: Map<string, MutableProjectMetrics>,
        project: string,
    ): MutableProjectMetrics {
        const existing = projectMap.get(project);

        if (existing) {
            return existing;
        }

        const metrics: MutableProjectMetrics = {
            project,
            totalTests: 0,
            passed: 0,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
            totalDurationMs: 0,
        };

        projectMap.set(project, metrics);

        return metrics;
    }

    /**
     * Convert project execution data into report metrics.
     */
    private calculateProjectMetrics(
        projectMap: Map<string, MutableProjectMetrics>,
    ): ProjectExecutionMetrics[] {
        return Array.from(projectMap.values()).map((project) => ({
            project: project.project,
            totalTests: project.totalTests,
            passed: project.passed,
            failed: project.failed,
            skipped: project.skipped,
            flaky: project.flaky,
            interrupted: project.interrupted,

            passRate: this.calculatePercentage(project.passed, project.totalTests || 1),

            averageDurationMs:
                project.totalTests > 0 ? project.totalDurationMs / project.totalTests : 0,
        }));
    }

    /**
     * Calculate percentages safely.
     */
    private calculatePercentage(value: number, total: number): number {
        return Number(((value / total) * 100).toFixed(2));
    }
}
