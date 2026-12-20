import type { Suite, TestResult } from '@playwright/test/reporter';

import type {
    ExecutionAnalytics,
    ProjectExecutionMetrics,
    SlowTestMetric,
} from '../types/ReportTypes';

/**
 * Internal mutable metrics used while calculating
 * project-wise execution statistics.
 */
interface MutableProjectMetrics {
    project: string;

    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    interrupted: number;

    totalDurationMs: number;
    measuredTests: number;
}

export class ExecutionMetrics {
    /**
     * Generates execution analytics from the Playwright test suite.
     *
     * Each test is counted once using its final outcome.
     * Retry attempts are counted separately only in totalRetries.
     */
    generate(suite: Suite): ExecutionAnalytics {
        const tests = suite.allTests();

        // Overall test status distribution.
        const distribution = {
            passed: 0,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
        };

        // Project-wise metrics.
        const projectMap = new Map<string, MutableProjectMetrics>();

        // Candidates for the slowest test report.
        const slowTestCandidates: SlowTestMetric[] = [];

        let totalRetries = 0;
        let totalTestExecutionDurationMs = 0;
        let measuredTests = 0;

        // Process every test in the Playwright suite.
        for (const test of tests) {
            const results = test.results;

            // Get the final execution attempt.
            const finalResult: TestResult | undefined =
                results.length > 0 ? results[results.length - 1] : undefined;

            // Identify the browser/project.
            const project = test.parent.project()?.name ?? 'unknown';

            // Initialize project metrics when required.
            if (!projectMap.has(project)) {
                projectMap.set(project, {
                    project,
                    totalTests: 0,
                    passed: 0,
                    failed: 0,
                    skipped: 0,
                    flaky: 0,
                    interrupted: 0,
                    totalDurationMs: 0,
                    measuredTests: 0,
                });
            }

            const projectMetrics = projectMap.get(project)!;

            projectMetrics.totalTests += 1;

            // Count additional attempts as retries.
            totalRetries += Math.max(0, results.length - 1);

            // Get the final outcome of the test.
            const outcome = test.outcome();

            /**
             * Status distribution.
             *
             * Interrupted tests are handled separately to ensure
             * every test contributes to exactly one status category.
             */
            if (finalResult?.status === 'interrupted') {
                distribution.interrupted += 1;
                projectMetrics.interrupted += 1;
            } else {
                switch (outcome) {
                    case 'expected':
                        distribution.passed += 1;
                        projectMetrics.passed += 1;
                        break;

                    case 'unexpected':
                        distribution.failed += 1;
                        projectMetrics.failed += 1;
                        break;

                    case 'flaky':
                        distribution.flaky += 1;
                        projectMetrics.flaky += 1;
                        break;

                    case 'skipped':
                        distribution.skipped += 1;
                        projectMetrics.skipped += 1;
                        break;
                }
            }

            // Calculate duration using the final attempt only.
            if (finalResult) {
                const duration = finalResult.duration;

                totalTestExecutionDurationMs += duration;
                measuredTests += 1;

                projectMetrics.totalDurationMs += duration;
                projectMetrics.measuredTests += 1;

                // Collect test information for slowest-test analysis.
                slowTestCandidates.push({
                    testId: test.id,
                    title: test.title,
                    file: test.location.file,
                    project,
                    durationMs: duration,
                });
            }
        }

        // Total number of unique tests across all projects.
        const totalTests = tests.length;

        /**
         * Calculate percentage.
         * Returns zero when the suite contains no tests.
         */
        const percentage = (value: number): number => {
            if (totalTests === 0) {
                return 0;
            }

            return Number(((value / totalTests) * 100).toFixed(2));
        };

        /**
         * Convert mutable project metrics into the
         * final ProjectExecutionMetrics structure.
         */
        const projectMetrics: ProjectExecutionMetrics[] = Array.from(projectMap.values()).map(
            (metrics) => ({
                project: metrics.project,

                totalTests: metrics.totalTests,
                passed: metrics.passed,
                failed: metrics.failed,
                skipped: metrics.skipped,
                flaky: metrics.flaky,
                interrupted: metrics.interrupted,

                passRate:
                    metrics.totalTests > 0
                        ? Number(((metrics.passed / metrics.totalTests) * 100).toFixed(2))
                        : 0,

                averageDurationMs:
                    metrics.measuredTests > 0
                        ? Number((metrics.totalDurationMs / metrics.measuredTests).toFixed(2))
                        : 0,
            }),
        );

        /**
         * Sort tests by final-attempt duration.
         * Return only the ten slowest tests.
         */
        const slowestTests: SlowTestMetric[] = slowTestCandidates
            .sort((a, b) => b.durationMs - a.durationMs)
            .slice(0, 10);

        // Generate final execution analytics.
        return {
            passRate: percentage(distribution.passed),

            failureRate: percentage(distribution.failed),

            flakyRate: percentage(distribution.flaky),

            averageTestDurationMs:
                measuredTests > 0
                    ? Number((totalTestExecutionDurationMs / measuredTests).toFixed(2))
                    : 0,

            totalTestExecutionDurationMs,

            totalRetries,

            statusDistribution: distribution,

            projectMetrics,

            slowestTests,
        };
    }
}
