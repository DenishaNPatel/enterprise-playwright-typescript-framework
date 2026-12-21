import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type {
    DashboardData,
    HistoricalDashboardData,
    ExecutionReport,
    ProjectExecutionMetrics,
} from '../types/ReportTypes';

export interface PublicMetricsRecord {
    schemaVersion: 1;
    recordId: string;
    workflowRunId: string;
    workflowRunAttempt: number;
    job: string;
    environment: 'qa' | 'staging' | 'production' | 'unknown';
    startTime: string;
    endTime: string;
    durationMs: number;
    overallStatus: string;
    summary: {
        totalTests: number;
        passed: number;
        failed: number;
        skipped: number;
        flaky: number;
        interrupted: number;
        totalAttempts: number;
        totalRetries: number;
    };
    analytics: {
        averageTestDurationMs: number;
        totalTestExecutionDurationMs: number;
        projectMetrics: ProjectExecutionMetrics[];
        failureCategories: { category: string; count: number }[];
    };
}

interface PublicHistory {
    schemaVersion: 1;
    generatedAt: string;
    records: PublicMetricsRecord[];
}

interface AggregatedRun {
    workflowRunId: string;
    workflowRunAttempt: number;
    startTime: string;
    endTime: string;
    durationMs: number;
    overallStatus: string;
    summary: PublicMetricsRecord['summary'];
    analytics: {
        passRate: number;
        failureRate: number;
        flakyRate: number;
        averageTestDurationMs: number;
        totalTestExecutionDurationMs: number;
        totalRetries: number;
        statusDistribution: PublicMetricsRecord['summary'];
        projectMetrics: ProjectExecutionMetrics[];
        failureCategories: { category: string; count: number }[];
    };
}

function safeJobName(value: string): string {
    return (
        value
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .slice(0, 40) || 'test-job'
    );
}

function getEnvironment(): PublicMetricsRecord['environment'] {
    const value = process.env.ENV?.toLowerCase();

    if (value === 'qa' || value === 'staging' || value === 'production') {
        return value;
    }

    return 'unknown';
}

/**
 * Creates a strict public-data projection.
 * Never serialize the complete ExecutionReport into this file.
 */
export function createPublicMetricsRecord(report: ExecutionReport): PublicMetricsRecord | null {
    const workflowRunId = process.env.GITHUB_RUN_ID;

    // Local runs do not need a public metrics artifact.
    if (!workflowRunId) {
        return null;
    }

    const attempt = Number(process.env.GITHUB_RUN_ATTEMPT ?? '1');
    const job = safeJobName(process.env.PUBLIC_METRICS_JOB ?? process.env.GITHUB_JOB ?? 'test-job');

    const failureCounts = new Map<string, number>();

    for (const test of report.tests) {
        if (test.status !== 'failed' && test.status !== 'timedOut') {
            continue;
        }

        const category = test.failureAnalysis?.category ?? 'unknown';
        failureCounts.set(category, (failureCounts.get(category) ?? 0) + 1);
    }

    return {
        schemaVersion: 1,
        recordId: `${workflowRunId}-${attempt}-${job}`,
        workflowRunId,
        workflowRunAttempt: Number.isInteger(attempt) && attempt > 0 ? attempt : 1,
        job,
        environment: getEnvironment(),
        startTime: report.startTime,
        endTime: report.endTime,
        durationMs: report.durationMs,
        overallStatus: report.overallStatus,
        summary: {
            totalTests: report.summary.totalTests,
            passed: report.summary.passed,
            failed: report.summary.failed,
            skipped: report.summary.skipped,
            flaky: report.summary.flaky,
            interrupted: report.summary.interrupted,
            totalAttempts: report.summary.totalAttempts,
            totalRetries: report.summary.totalRetries,
        },
        analytics: {
            averageTestDurationMs: report.analytics.averageTestDurationMs,
            totalTestExecutionDurationMs: report.analytics.totalTestExecutionDurationMs,
            projectMetrics: report.analytics.projectMetrics.map((project) => ({
                project: project.project,
                totalTests: project.totalTests,
                passed: project.passed,
                failed: project.failed,
                skipped: project.skipped,
                flaky: project.flaky,
                interrupted: project.interrupted,
                passRate: project.passRate,
                averageDurationMs: project.averageDurationMs,
            })),
            failureCategories: Array.from(failureCounts.entries()).map(([category, count]) => ({
                category,
                count,
            })),
        },
    };
}

export class PublicMetricsWriter {
    async write(report: ExecutionReport): Promise<string | null> {
        const record = createPublicMetricsRecord(report);

        if (!record) {
            return null;
        }

        const outputDirectory = path.resolve('reports/public-metrics');
        await mkdir(outputDirectory, { recursive: true });

        const outputPath = path.join(outputDirectory, `${record.recordId}.json`);

        await writeFile(outputPath, JSON.stringify(record, null, 2), 'utf-8');

        return outputPath;
    }
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

const publicProjects = new Set(['chromium', 'firefox', 'webkit']);

const publicFailureCategories = new Set([
    'locator',
    'assertion',
    'navigation',
    'network',
    'api',
    'test-data',
    'configuration',
    'environment',
    'timeout',
    'unknown',
]);

const publicJobs = new Set(['api', 'ui-chromium', 'ui-firefox', 'ui-webkit', 'integration']);

function isCount(value: unknown): value is number {
    return isFiniteNumber(value) && Number.isSafeInteger(value);
}

/**
 * Validates downloaded records before they are merged into public history.
 * Unknown properties are discarded by rebuilding the approved structure.
 */
export function sanitizePublicMetrics(value: unknown): PublicMetricsRecord {
    if (!value || typeof value !== 'object') {
        throw new Error('Invalid public metrics record.');
    }

    const input = value as PublicMetricsRecord;

    if (
        input.schemaVersion !== 1 ||
        typeof input.recordId !== 'string' ||
        !/^\d+-\d+-[a-z0-9-]+$/.test(input.recordId) ||
        typeof input.workflowRunId !== 'string' ||
        !/^\d+$/.test(input.workflowRunId) ||
        !Number.isInteger(input.workflowRunAttempt) ||
        input.workflowRunAttempt < 1 ||
        typeof input.job !== 'string' ||
        !['qa', 'staging', 'production', 'unknown'].includes(input.environment) ||
        typeof input.startTime !== 'string' ||
        Number.isNaN(Date.parse(input.startTime)) ||
        typeof input.endTime !== 'string' ||
        Number.isNaN(Date.parse(input.endTime)) ||
        !isFiniteNumber(input.durationMs) ||
        typeof input.overallStatus !== 'string' ||
        !input.summary ||
        !input.analytics ||
        !Array.isArray(input.analytics.projectMetrics) ||
        !Array.isArray(input.analytics.failureCategories)
    ) {
        throw new Error(`Public metrics validation failed: ${input.recordId ?? 'unknown record'}`);
    }

    const countFields = [
        'totalTests',
        'passed',
        'failed',
        'skipped',
        'flaky',
        'interrupted',
        'totalAttempts',
        'totalRetries',
    ] as const;

    for (const field of countFields) {
        if (!isCount(input.summary[field])) {
            throw new Error(`Invalid public metrics count: ${field}`);
        }
    }

    if (
        !publicJobs.has(input.job) ||
        input.recordId !== `${input.workflowRunId}-${input.workflowRunAttempt}-${input.job}` ||
        !['passed', 'failed', 'timedout', 'interrupted'].includes(
            input.overallStatus.toLowerCase(),
        ) ||
        Date.parse(input.endTime) < Date.parse(input.startTime)
    ) {
        throw new Error('Invalid public metrics identity or status.');
    }

    for (const project of input.analytics.projectMetrics) {
        if (
            !project ||
            !publicProjects.has(project.project) ||
            ![
                project.totalTests,
                project.passed,
                project.failed,
                project.skipped,
                project.flaky,
                project.interrupted,
            ].every(isCount) ||
            !isFiniteNumber(project.passRate) ||
            project.passRate > 100 ||
            !isFiniteNumber(project.averageDurationMs)
        ) {
            throw new Error('Invalid public project metrics.');
        }
    }

    for (const failure of input.analytics.failureCategories) {
        if (!failure || !publicFailureCategories.has(failure.category) || !isCount(failure.count)) {
            throw new Error('Invalid public failure category.');
        }
    }
    if (
        !isFiniteNumber(input.analytics.averageTestDurationMs) ||
        !isFiniteNumber(input.analytics.totalTestExecutionDurationMs)
    ) {
        throw new Error('Invalid public analytics duration.');
    }

    return {
        schemaVersion: 1,
        recordId: input.recordId,
        workflowRunId: input.workflowRunId,
        workflowRunAttempt: input.workflowRunAttempt,
        job: safeJobName(input.job),
        environment: input.environment,
        startTime: input.startTime,
        endTime: input.endTime,
        durationMs: input.durationMs,
        overallStatus: input.overallStatus,
        summary: {
            totalTests: input.summary.totalTests,
            passed: input.summary.passed,
            failed: input.summary.failed,
            skipped: input.summary.skipped,
            flaky: input.summary.flaky,
            interrupted: input.summary.interrupted,
            totalAttempts: input.summary.totalAttempts,
            totalRetries: input.summary.totalRetries,
        },
        analytics: {
            averageTestDurationMs: input.analytics.averageTestDurationMs,
            totalTestExecutionDurationMs: input.analytics.totalTestExecutionDurationMs,
            projectMetrics: input.analytics.projectMetrics.map((project) => ({
                project: String(project.project).slice(0, 80),
                totalTests: project.totalTests,
                passed: project.passed,
                failed: project.failed,
                skipped: project.skipped,
                flaky: project.flaky,
                interrupted: project.interrupted,
                passRate: project.passRate,
                averageDurationMs: project.averageDurationMs,
            })),
            failureCategories: input.analytics.failureCategories.map((item) => ({
                category: String(item.category).slice(0, 40),
                count: item.count,
            })),
        },
    };
}

function aggregateRuns(records: PublicMetricsRecord[]): AggregatedRun[] {
    const groups = new Map<string, PublicMetricsRecord[]>();

    for (const record of records) {
        const key = `${record.workflowRunId}-${record.workflowRunAttempt}`;
        const group = groups.get(key) ?? [];
        group.push(record);
        groups.set(key, group);
    }

    return Array.from(groups.values())
        .map((group) => {
            const first = group[0];
            const summary = {
                totalTests: 0,
                passed: 0,
                failed: 0,
                skipped: 0,
                flaky: 0,
                interrupted: 0,
                totalAttempts: 0,
                totalRetries: 0,
            };

            const projects = new Map<string, ProjectExecutionMetrics>();
            const failures = new Map<string, number>();

            for (const record of group) {
                for (const key of Object.keys(summary) as (keyof typeof summary)[]) {
                    summary[key] += record.summary[key];
                }

                for (const project of record.analytics.projectMetrics) {
                    const existing = projects.get(project.project);

                    if (existing) {
                        existing.totalTests += project.totalTests;
                        existing.passed += project.passed;
                        existing.failed += project.failed;
                        existing.skipped += project.skipped;
                        existing.flaky += project.flaky;
                        existing.interrupted += project.interrupted;
                        existing.averageDurationMs +=
                            project.averageDurationMs * project.totalTests;
                    } else {
                        projects.set(project.project, {
                            ...project,
                            averageDurationMs: project.averageDurationMs * project.totalTests,
                        });
                    }
                }

                for (const failure of record.analytics.failureCategories) {
                    failures.set(
                        failure.category,
                        (failures.get(failure.category) ?? 0) + failure.count,
                    );
                }
            }

            const startTime = group
                .map((record) => record.startTime)
                .sort((a, b) => Date.parse(a) - Date.parse(b))[0];

            const endTime = group
                .map((record) => record.endTime)
                .sort((a, b) => Date.parse(b) - Date.parse(a))[0];

            const totalTests = summary.totalTests;

            const projectMetrics = Array.from(projects.values()).map((project) => ({
                ...project,
                passRate: project.totalTests ? (project.passed / project.totalTests) * 100 : 0,
                averageDurationMs: project.totalTests
                    ? project.averageDurationMs / project.totalTests
                    : 0,
            }));

            const totalExecutionDuration = group.reduce(
                (total, record) => total + record.analytics.totalTestExecutionDurationMs,
                0,
            );

            return {
                workflowRunId: first.workflowRunId,
                workflowRunAttempt: first.workflowRunAttempt,
                startTime,
                endTime,
                durationMs: Math.max(0, Date.parse(endTime) - Date.parse(startTime)),
                overallStatus: group.every((record) => record.overallStatus === 'passed')
                    ? 'passed'
                    : 'failed',
                summary,
                analytics: {
                    passRate: totalTests ? (summary.passed / totalTests) * 100 : 0,
                    failureRate: totalTests ? (summary.failed / totalTests) * 100 : 0,
                    flakyRate: totalTests ? (summary.flaky / totalTests) * 100 : 0,
                    averageTestDurationMs: totalTests
                        ? group.reduce(
                              (total, record) =>
                                  total +
                                  record.analytics.averageTestDurationMs *
                                      record.summary.totalTests,
                              0,
                          ) / totalTests
                        : 0,
                    totalTestExecutionDurationMs: totalExecutionDuration,
                    totalRetries: summary.totalRetries,
                    statusDistribution: summary,
                    projectMetrics,
                    failureCategories: Array.from(failures.entries()).map(([category, count]) => ({
                        category,
                        count,
                    })),
                },
            };
        })
        .sort((a, b) => Date.parse(a.endTime) - Date.parse(b.endTime));
}

export function buildPublicDashboard(records: PublicMetricsRecord[]): DashboardData {
    const runs = aggregateRuns(records);

    if (runs.length === 0) {
        throw new Error('No public metrics are available to build the dashboard.');
    }

    const latest = runs[runs.length - 1];
    const summary = latest.summary;
    const analytics = latest.analytics;

    return {
        framework: 'Playwright',
        reportVersion: 'Public Metrics v1',
        overallStatus: latest.overallStatus,
        startTime: latest.startTime,
        endTime: latest.endTime,
        durationMs: latest.durationMs,
        kpis: [
            { label: 'Total Tests', value: summary.totalTests },
            { label: 'Passed', value: summary.passed },
            { label: 'Failed', value: summary.failed },
            { label: 'Skipped', value: summary.skipped },
            { label: 'Flaky', value: summary.flaky },
            { label: 'Pass Rate', value: analytics.passRate, percentage: analytics.passRate },
            {
                label: 'Failure Rate',
                value: analytics.failureRate,
                percentage: analytics.failureRate,
            },
            { label: 'Total Retries', value: summary.totalRetries },
        ],
        statusDistribution: {
            labels: ['Passed', 'Failed', 'Skipped', 'Flaky', 'Interrupted'],
            values: [
                summary.passed,
                summary.failed,
                summary.skipped,
                summary.flaky,
                summary.interrupted,
            ],
        },
        projectMetrics: analytics.projectMetrics.map((project) => ({
            project: project.project,
            totalTests: project.totalTests,
            passed: project.passed,
            failed: project.failed,
            skipped: project.skipped,
            flaky: project.flaky,
            passRate: project.passRate,
            averageDurationMs: project.averageDurationMs,
        })),
        failureCategories: analytics.failureCategories,
        // Individual test names and durations are intentionally excluded.
        slowestTests: [],
        evidenceSummary: {
            totalEvidence: 0,
            available: 0,
            missing: 0,
            unavailable: 0,
        },
        generatedAt: new Date().toISOString(),
    };
}

export function buildPublicHistoricalDashboard(
    records: PublicMetricsRecord[],
): HistoricalDashboardData {
    const runs = aggregateRuns(records);

    const average = (values: number[]): number =>
        values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0;

    return {
        totalRuns: runs.length,
        averagePassRate: average(runs.map((run) => run.analytics.passRate)),
        averageFailureRate: average(runs.map((run) => run.analytics.failureRate)),
        averageFlakyRate: average(runs.map((run) => run.analytics.flakyRate)),
        averageExecutionDurationMs: average(runs.map((run) => run.durationMs)),
        passRateTrend: runs.map((run) => ({
            executionDate: run.endTime,
            passRate: run.analytics.passRate,
            totalTests: run.summary.totalTests,
            passed: run.summary.passed,
            failed: run.summary.failed,
        })),
        failureTrend: runs.map((run) => ({
            executionDate: run.endTime,
            failureRate: run.analytics.failureRate,
            failed: run.summary.failed,
            totalTests: run.summary.totalTests,
        })),
        flakyTestTrend: runs.map((run) => ({
            executionDate: run.endTime,
            flakyRate: run.analytics.flakyRate,
            flakyTests: run.summary.flaky,
            totalTests: run.summary.totalTests,
        })),
        executionDurationTrend: runs.map((run) => ({
            executionDate: run.endTime,
            durationMs: run.durationMs,
            averageTestDurationMs: run.analytics.averageTestDurationMs,
        })),
        generatedAt: new Date().toISOString(),
    };
}

export function mergePublicHistory(
    previous: PublicMetricsRecord[],
    incoming: PublicMetricsRecord[],
): PublicMetricsRecord[] {
    const merged = new Map<string, PublicMetricsRecord>();

    for (const record of [...previous, ...incoming]) {
        const sanitized = sanitizePublicMetrics(record);
        merged.set(sanitized.recordId, sanitized);
    }

    return Array.from(merged.values())
        .sort((a, b) => Date.parse(a.endTime) - Date.parse(b.endTime))
        .slice(-500);
}

export async function writePublicHistory(
    filePath: string,
    records: PublicMetricsRecord[],
): Promise<void> {
    const history: PublicHistory = {
        schemaVersion: 1,
        generatedAt: new Date().toISOString(),
        records,
    };

    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(history, null, 2), 'utf-8');
}
