import { test, expect } from '@playwright/test';
import path from 'node:path';

import { DashboardDataBuilder } from '../../src/reporting/dashboard/DashboardDataBuilder';

import type { ExecutionReport } from '../../src/reporting/types/ReportTypes';

test.describe('DashboardDataBuilder - Public Data Sanitization', () => {
    const builder = new DashboardDataBuilder();

    const createReport = (file: string): ExecutionReport =>
        ({
            framework: 'Playwright',
            reportVersion: '1.0.0',
            overallStatus: 'passed',
            startTime: '2026-12-21T10:00:00.000Z',
            endTime: '2026-12-21T10:01:00.000Z',
            durationMs: 60_000,
            summary: {
                totalTests: 1,
                passed: 1,
                failed: 0,
                skipped: 0,
                flaky: 0,
                interrupted: 0,
                totalAttempts: 1,
                totalRetries: 0,
            },
            analytics: {
                passRate: 100,
                failureRate: 0,
                flakyRate: 0,
                averageTestDurationMs: 1000,
                totalTestExecutionDurationMs: 1000,
                totalRetries: 0,
                statusDistribution: {
                    passed: 1,
                    failed: 0,
                    skipped: 0,
                    flaky: 0,
                    interrupted: 0,
                },
                projectMetrics: [
                    {
                        project: 'chromium',
                        totalTests: 1,
                        passed: 1,
                        failed: 0,
                        skipped: 0,
                        flaky: 0,
                        interrupted: 0,
                        passRate: 100,
                        averageDurationMs: 1000,
                    },
                ],
                slowestTests: [
                    {
                        testId: 'test-001',
                        title: 'Example test',
                        file,
                        project: 'chromium',
                        durationMs: 1000,
                    },
                ],
            },
            tests: [],
            evidenceSummary: {
                totalEvidence: 0,
                screenshots: 0,
                videos: 0,
                traces: 0,
                attachments: 0,
                other: 0,
                available: 0,
                missing: 0,
                unavailable: 0,
            },
        }) as ExecutionReport;

    test('should convert absolute paths into repository-relative paths', () => {
        const absolutePath = path.join(process.cwd(), 'tests', 'integration', 'api-to-ui.spec.ts');

        const result = builder.build(createReport(absolutePath));

        expect(result.slowestTests[0].file).toBe('tests/integration/api-to-ui.spec.ts');
    });

    test('should normalize repository-relative paths to forward slashes', () => {
        const relativePath = path.join('tests', 'ui', 'auth', 'login.spec.ts');

        const result = builder.build(createReport(relativePath));

        expect(result.slowestTests[0].file).toBe('tests/ui/auth/login.spec.ts');
    });

    test('should not expose paths outside the repository', () => {
        const externalPath = path.resolve(process.cwd(), '..', 'private', 'secret.spec.ts');

        const result = builder.build(createReport(externalPath));

        expect(result.slowestTests[0].file).toBe('secret.spec.ts');
        expect(result.slowestTests[0].file).not.toContain(process.cwd());
        expect(result.slowestTests[0].file).not.toContain('private');
    });

    test('should preserve slow-test metadata while sanitizing paths', () => {
        const absolutePath = path.join(process.cwd(), 'tests', 'reporting', 'example.spec.ts');

        const result = builder.build(createReport(absolutePath));

        expect(result.slowestTests[0]).toEqual({
            title: 'Example test',
            file: 'tests/reporting/example.spec.ts',
            project: 'chromium',
            durationMs: 1000,
        });
    });
});
