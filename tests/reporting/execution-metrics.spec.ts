import { test, expect } from '@playwright/test';

import type { Suite, TestCase, TestResult } from '@playwright/test/reporter';

import { ExecutionMetrics } from '../../src/reporting/analytics/ExecutionMetrics';

interface MockTestOptions {
    id: string;
    title: string;
    project: string;
    outcome: 'expected' | 'unexpected' | 'flaky' | 'skipped';
    durations?: number[];
    lastStatus?: 'passed' | 'failed' | 'timedOut' | 'skipped' | 'interrupted';
}

function createMockTest(options: MockTestOptions): TestCase {
    const results = (options.durations ?? []).map((duration, index) => ({
        duration,
        status:
            index === (options.durations ?? []).length - 1
                ? (options.lastStatus ?? 'passed')
                : 'failed',
    }));

    const mockTest = {
        id: options.id,
        title: options.title,
        location: {
            file: `tests/${options.project}/${options.id}.spec.ts`,
            line: 1,
            column: 1,
        },
        parent: {
            project: () => ({
                name: options.project,
            }),
        },
        results: results as TestResult[],
        outcome: () => options.outcome,
    };

    return mockTest as unknown as TestCase;
}

function createMockSuite(tests: TestCase[]): Suite {
    return {
        allTests: () => tests,
    } as unknown as Suite;
}

test.describe(
    'ExecutionMetrics',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-003' },
            { type: 'feature', description: 'Execution Metrics' },
            { type: 'priority', description: 'High' },
        ],
    },
    () => {
        const metricsCalculator = new ExecutionMetrics();

        test('should calculate pass, failure and flaky rates', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Login test',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [1000],
                }),
                createMockTest({
                    id: 'test-2',
                    title: 'Cart test',
                    project: 'chromium',
                    outcome: 'unexpected',
                    durations: [2000],
                    lastStatus: 'failed',
                }),
                createMockTest({
                    id: 'test-3',
                    title: 'Checkout test',
                    project: 'chromium',
                    outcome: 'flaky',
                    durations: [1000, 1500],
                }),
                createMockTest({
                    id: 'test-4',
                    title: 'Search test',
                    project: 'chromium',
                    outcome: 'skipped',
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.passRate).toBe(25);
            expect(result.failureRate).toBe(25);
            expect(result.flakyRate).toBe(25);

            expect(result.statusDistribution).toEqual({
                passed: 1,
                failed: 1,
                skipped: 1,
                flaky: 1,
                interrupted: 0,
            });
        });

        test('should count retries without counting attempts as separate tests', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Retry test',
                    project: 'chromium',
                    outcome: 'flaky',
                    durations: [1000, 1500],
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.totalRetries).toBe(1);
            expect(result.statusDistribution.flaky).toBe(1);
            expect(result.totalTestExecutionDurationMs).toBe(1500);
        });

        test('should calculate average final-attempt duration', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Test one',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [1000],
                }),
                createMockTest({
                    id: 'test-2',
                    title: 'Test two',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [2000],
                }),
                createMockTest({
                    id: 'test-3',
                    title: 'Skipped test',
                    project: 'chromium',
                    outcome: 'skipped',
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.totalTestExecutionDurationMs).toBe(3000);
            expect(result.averageTestDurationMs).toBe(1500);
        });

        test('should calculate metrics separately for each project', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Chromium test',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [1000],
                }),
                createMockTest({
                    id: 'test-2',
                    title: 'Firefox test',
                    project: 'firefox',
                    outcome: 'unexpected',
                    durations: [2000],
                    lastStatus: 'failed',
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.projectMetrics).toHaveLength(2);

            const chromium = result.projectMetrics.find(
                (project) => project.project === 'chromium',
            );

            const firefox = result.projectMetrics.find((project) => project.project === 'firefox');

            expect(chromium?.passed).toBe(1);
            expect(chromium?.passRate).toBe(100);

            expect(firefox?.failed).toBe(1);
            expect(firefox?.passRate).toBe(0);
        });

        test('should identify the ten slowest tests', () => {
            const mockTests = Array.from({ length: 12 }, (_, index) =>
                createMockTest({
                    id: `test-${index + 1}`,
                    title: `Test ${index + 1}`,
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [(index + 1) * 1000],
                }),
            );

            const result = metricsCalculator.generate(createMockSuite(mockTests));

            expect(result.slowestTests).toHaveLength(10);
            expect(result.slowestTests[0].durationMs).toBe(12000);
            expect(result.slowestTests[9].durationMs).toBe(3000);
        });

        test('should count interrupted tests only once', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Interrupted test',
                    project: 'chromium',
                    outcome: 'unexpected',
                    durations: [1000],
                    lastStatus: 'interrupted',
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.statusDistribution).toEqual({
                passed: 0,
                failed: 0,
                skipped: 0,
                flaky: 0,
                interrupted: 1,
            });
        });

        test('should handle an empty test suite', () => {
            const result = metricsCalculator.generate(createMockSuite([]));

            expect(result.passRate).toBe(0);
            expect(result.failureRate).toBe(0);
            expect(result.flakyRate).toBe(0);
            expect(result.totalRetries).toBe(0);
            expect(result.averageTestDurationMs).toBe(0);
            expect(result.totalTestExecutionDurationMs).toBe(0);
            expect(result.slowestTests).toHaveLength(0);
        });

        test('should handle tests with no execution results', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Skipped before execution',
                    project: 'chromium',
                    outcome: 'skipped',
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.statusDistribution.skipped).toBe(1);
            expect(result.averageTestDurationMs).toBe(0);
            expect(result.totalTestExecutionDurationMs).toBe(0);
            expect(result.totalRetries).toBe(0);
        });

        test('should calculate duration using the final retry attempt', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Retry duration test',
                    project: 'chromium',
                    outcome: 'flaky',
                    durations: [3000, 1000],
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.totalRetries).toBe(1);
            expect(result.totalTestExecutionDurationMs).toBe(1000);
            expect(result.averageTestDurationMs).toBe(1000);
        });

        test('should return slowest tests in descending duration order', () => {
            const suite = createMockSuite([
                createMockTest({
                    id: 'test-1',
                    title: 'Fast test',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [500],
                }),
                createMockTest({
                    id: 'test-2',
                    title: 'Slow test',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [5000],
                }),
                createMockTest({
                    id: 'test-3',
                    title: 'Medium test',
                    project: 'chromium',
                    outcome: 'expected',
                    durations: [2000],
                }),
            ]);

            const result = metricsCalculator.generate(suite);

            expect(result.slowestTests[0].title).toBe('Slow test');
            expect(result.slowestTests[1].title).toBe('Medium test');
            expect(result.slowestTests[2].title).toBe('Fast test');
        });
    },
);
