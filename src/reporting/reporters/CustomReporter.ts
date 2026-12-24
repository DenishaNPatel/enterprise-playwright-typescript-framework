import type {
    FullConfig,
    FullResult,
    Reporter,
    Suite,
    TestCase,
    TestResult,
} from '@playwright/test/reporter';

import { Logger } from '../../utils/Logger';

import { ReportManager } from './ReportManager';

import { ExecutionMetrics } from '../analytics/ExecutionMetrics';

import { FailureAnalyzer } from '../failure/FailureAnalyzer';

import { TestEvidenceManager } from '../evidence/TestEvidenceManager';

import { historicalAnalytics } from '../analytics/HistoricalAnalytics';

import { PublicMetricsWriter } from '../analytics/PublicMetrics';

import { FlakinessHistory } from '../../flakiness/FlakinessHistory';

import type {
    ExecutionReport,
    ExecutionSummary,
    TestExecutionRecord,
    TestExecutionStatus,
    TestOutcome,
} from '../types/ReportTypes';

export default class CustomReporter implements Reporter {
    private readonly reportManager = new ReportManager();
    private readonly executionMetrics = new ExecutionMetrics();
    private readonly failureAnalyzer = new FailureAnalyzer();
    private readonly evidenceManager = new TestEvidenceManager();
    private readonly publicMetricsWriter = new PublicMetricsWriter();

    private suite?: Suite;
    private startTime?: Date;

    private readonly testRecords: TestExecutionRecord[] = [];

    /**
     * Called once before test execution starts.
     */
    onBegin(config: FullConfig, suite: Suite): void {
        this.startTime = new Date();
        this.suite = suite;

        Logger.info('Playwright execution started', {
            rootDirectory: config.rootDir,
            totalTests: suite.allTests().length,
            workers: config.workers,
        });

        console.log('\n========================================');
        console.log(' ENTERPRISE PLAYWRIGHT TEST EXECUTION');
        console.log('========================================');

        console.log(`Root directory: ${config.rootDir}`);
        console.log(`Total tests: ${suite.allTests().length}`);
        console.log(`Workers: ${config.workers}`);

        console.log('========================================\n');
    }

    /**
     * Called before every test attempt.
     */
    onTestBegin(test: TestCase, result: TestResult): void {
        const projectName = test.parent.project()?.name ?? 'unknown';

        Logger.info('Test attempt started', {
            testId: test.id,
            title: test.title,
            file: test.location.file,
            project: projectName,
            retry: result.retry,
            workerIndex: result.workerIndex,
        });

        console.log(
            `[STARTED] ${test.title} | ` + `Project: ${projectName} | ` + `Retry: ${result.retry}`,
        );
    }

    /**
     * Called after every test attempt.
     * A retried test produces multiple records.
     */

    async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
        const errors = result.errors.map((error) => ({
            message: error.message,
            stack: error.stack,
            value: typeof error.value === 'string' ? error.value : undefined,
        }));

        const attachments = result.attachments.map((attachment) => ({
            name: attachment.name,
            contentType: attachment.contentType,
            path: attachment.path,
        }));

        const annotations = test.annotations.map((annotation) => ({
            type: annotation.type,
            description: annotation.description,
        }));

        const record: TestExecutionRecord = {
            testId: test.id,
            title: test.title,
            titlePath: test.titlePath(),
            file: test.location.file,
            line: test.location.line,
            column: test.location.column,
            project: test.parent.project()?.name ?? 'unknown',
            status: this.normalizeStatus(result.status),
            outcome: 'unexpected',
            retry: result.retry,
            durationMs: result.duration,
            startTime: result.startTime.toISOString(),
            errors,
            attachments,
            annotations,
        };

        // Analyze failed and timed-out attempts.
        if (result.status === 'failed' || result.status === 'timedOut') {
            record.failureAnalysis = this.failureAnalyzer.analyze(errors);
        }

        // Collect evidence for this specific test attempt.
        record.evidence = await this.evidenceManager.collectEvidence(
            {
                testId: test.id,
                testTitle: test.title,
                project: record.project,
                retry: result.retry,
            },
            attachments,
        );

        this.testRecords.push(record);

        Logger.info('Test attempt completed', {
            testId: test.id,
            title: test.title,
            project: record.project,
            status: record.status,
            retry: result.retry,
            durationMs: result.duration,
        });
    }

    /**
     * Called once after the complete test run.
     */

    async onEnd(result: FullResult): Promise<void> {
        if (!this.suite || !this.startTime) {
            throw new Error(
                'CustomReporter was not properly initialized. onBegin() must execute first.',
            );
        }

        const endTime = new Date();

        const durationMs = endTime.getTime() - this.startTime.getTime();

        // Apply final Playwright outcomes to all test attempts.
        this.applyFinalOutcomes();

        // Calculate overall execution summary.
        const summary = this.calculateSummary();

        Logger.info('Playwright execution completed', {
            overallStatus: result.status,
            totalTests: summary.totalTests,
            passed: summary.passed,
            failed: summary.failed,
            flaky: summary.flaky,
            skipped: summary.skipped,
            interrupted: summary.interrupted,
            totalRetries: summary.totalRetries,
        });

        // Generate execution analytics.
        const analytics = this.executionMetrics.generate(this.suite);

        // Determine overall execution status.
        const overallStatus = result.status;

        const allEvidence = this.testRecords.flatMap((record) => record.evidence ?? []);

        const evidenceSummary = this.evidenceManager.generateSummary(allEvidence);

        // Build the complete execution report.
        const report: ExecutionReport = {
            framework: 'Playwright',
            reportVersion: '1.0.0',

            startTime: this.startTime.toISOString(),
            endTime: endTime.toISOString(),
            durationMs,

            overallStatus,

            summary,
            analytics,

            tests: this.testRecords,

            evidenceSummary,
        };

        // Generate JSON execution report.
        await this.reportManager.generateReport(report);

        // Write an aggregate-only record for the public dashboard.
        // The writer does nothing during local runs without GITHUB_RUN_ID.
        try {
            const publicMetricsPath = await this.publicMetricsWriter.write(report);

            if (publicMetricsPath) {
                console.log(`[Public Metrics] Sanitized metrics saved: ${publicMetricsPath}`);
            }
        } catch (error) {
            Logger.error('Failed to write sanitized public metrics', error);
            console.error('[Public Metrics] Failed to write sanitized metrics:', error);
            throw error;
        }

        // Log execution summary.
        this.printSummary(summary);

        // Save execution to historical analytics.
        try {
            const historicalRecord = await historicalAnalytics.recordExecution(report);

            console.log(`[Historical Analytics] Execution saved: ${historicalRecord.runId}`);
        } catch (error) {
            Logger.error('Failed to save execution history', error);
            console.error('[Historical Analytics] Failed to save execution history:', error);
        }

        // Generate historical test stability and quarantine recommendations.
        try {
            const flakinessHistory = new FlakinessHistory();

            const flakinessReportPath = await flakinessHistory.saveReport();

            console.log(`[Flakiness] Stability report saved: ${flakinessReportPath}`);
        } catch (error) {
            Logger.error('Failed to generate flakiness report', error);

            console.error('[Flakiness] Failed to generate stability report:', error);
        }

        // Log analytics.
        console.log('\n========== EXECUTION ANALYTICS ==========');

        console.log(`Pass Rate: ${analytics.passRate}%`);
        console.log(`Failure Rate: ${analytics.failureRate}%`);
        console.log(`Flaky Rate: ${analytics.flakyRate}%`);

        console.log(`Average Test Duration: ${analytics.averageTestDurationMs} ms`);

        console.log(`Total Test Execution Duration: ${analytics.totalTestExecutionDurationMs} ms`);

        console.log(`Total Retries: ${analytics.totalRetries}`);

        console.log('\nProject-wise Metrics:');

        for (const project of analytics.projectMetrics) {
            console.log(`\nProject: ${project.project}`);
            console.log(`Total Tests: ${project.totalTests}`);
            console.log(`Passed: ${project.passed}`);
            console.log(`Failed: ${project.failed}`);
            console.log(`Flaky: ${project.flaky}`);
            console.log(`Skipped: ${project.skipped}`);
            console.log(`Interrupted: ${project.interrupted}`);
            console.log(`Pass Rate: ${project.passRate}%`);
            console.log(`Average Duration: ${project.averageDurationMs} ms`);
        }

        console.log('\nTop 10 Slowest Tests:');

        for (const [index, test] of analytics.slowestTests.entries()) {
            console.log(`${index + 1}. ${test.title} | ${test.project} | ${test.durationMs} ms`);
        }

        console.log('\n=========================================');
    }

    /**
     * Update every attempt with the final test outcome.
     */
    private applyFinalOutcomes(): void {
        if (!this.suite) {
            return;
        }

        const outcomeMap = new Map<string, TestOutcome>();

        for (const test of this.suite.allTests()) {
            const projectName = test.parent.project()?.name ?? 'unknown';

            const key = this.getTestKey(test.id, projectName);

            outcomeMap.set(key, test.outcome() as TestOutcome);
        }

        for (const record of this.testRecords) {
            const key = this.getTestKey(record.testId, record.project);

            record.outcome = outcomeMap.get(key) ?? 'unexpected';
        }
    }

    /**
     * Calculate final test counts.
     * Each test is counted once, regardless of retries.
     */
    private calculateSummary(): ExecutionSummary {
        const tests = this.suite?.allTests() ?? [];

        const summary: ExecutionSummary = {
            totalTests: tests.length,
            passed: 0,
            failed: 0,
            skipped: 0,
            flaky: 0,
            interrupted: 0,
            totalAttempts: this.testRecords.length,
            totalRetries: 0,
        };

        for (const test of tests) {
            const outcome = test.outcome();

            const lastResult = test.results[test.results.length - 1];

            summary.totalRetries += Math.max(0, test.results.length - 1);

            if (lastResult?.status === 'interrupted') {
                summary.interrupted++;
                continue;
            }

            switch (outcome) {
                case 'expected':
                    summary.passed++;
                    break;

                case 'unexpected':
                    summary.failed++;
                    break;

                case 'flaky':
                    summary.flaky++;
                    break;

                case 'skipped':
                    summary.skipped++;
                    break;
            }
        }

        return summary;
    }

    /**
     * Normalize Playwright attempt status.
     */
    private normalizeStatus(status: TestResult['status']): TestExecutionStatus {
        return status;
    }

    /**
     * Build a unique key for a test in a project.
     */
    private getTestKey(testId: string, project: string): string {
        return `${project}::${testId}`;
    }

    /**
     * Print execution summary.
     */
    private printSummary(summary: ExecutionSummary): void {
        console.log('\n========================================');
        console.log(' TEST EXECUTION SUMMARY');
        console.log('========================================');

        console.log(`Total tests: ${summary.totalTests}`);
        console.log(`Passed: ${summary.passed}`);
        console.log(`Failed: ${summary.failed}`);
        console.log(`Skipped: ${summary.skipped}`);
        console.log(`Flaky: ${summary.flaky}`);
        console.log(`Interrupted: ${summary.interrupted}`);
        console.log(`Total attempts: ${summary.totalAttempts}`);
        console.log(`Total retries: ${summary.totalRetries}`);

        console.log('========================================\n');
    }
}
