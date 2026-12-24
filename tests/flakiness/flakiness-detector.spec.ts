import { test, expect } from '@playwright/test';

import { FlakinessDetector } from '../../src/flakiness/FlakinessDetector';

import type { TestExecutionRecord } from '../../src/reporting/types/ReportTypes';

function createRecord(overrides: Partial<TestExecutionRecord> = {}): TestExecutionRecord {
    return {
        testId: 'test-001',
        title: 'Login validation',
        titlePath: ['Login', 'Login validation'],
        file: 'tests/ui/auth/login.spec.ts',
        line: 10,
        column: 1,
        project: 'chromium',
        status: 'passed',
        outcome: 'expected',
        retry: 0,
        durationMs: 100,
        startTime: '2026-01-01T00:00:00.000Z',
        errors: [],
        attachments: [],
        annotations: [],
        ...overrides,
    };
}

test.describe('Flakiness Detector', () => {
    const detector = new FlakinessDetector();

    test('should combine retry attempts into one flaky observation', () => {
        const observations = detector.extractObservations(
            [
                createRecord({
                    status: 'failed',
                    outcome: 'flaky',
                    retry: 0,
                }),
                createRecord({
                    status: 'passed',
                    outcome: 'flaky',
                    retry: 1,
                }),
            ],
            'run-001',
            '2026-01-01T00:00:00.000Z',
        );

        expect(observations).toHaveLength(1);
        expect(observations[0].outcome).toBe('flaky');
        expect(observations[0].retries).toBe(1);
    });

    test('should exclude skipped and interrupted tests', () => {
        const observations = detector.extractObservations(
            [
                createRecord({
                    status: 'skipped',
                    outcome: 'skipped',
                }),
                createRecord({
                    testId: 'test-002',
                    status: 'interrupted',
                }),
            ],
            'run-002',
            '2026-01-01T00:00:00.000Z',
        );

        expect(observations).toHaveLength(0);
    });

    test('should distinguish permanent failures from flaky tests', () => {
        const observations = detector.extractObservations(
            [
                createRecord({
                    status: 'failed',
                    outcome: 'unexpected',
                }),
            ],
            'run-003',
            '2026-01-01T00:00:00.000Z',
        );

        expect(observations[0].outcome).toBe('failed');
    });

    test('should keep browser project results separate', () => {
        const observations = detector.extractObservations(
            [createRecord(), createRecord({ project: 'firefox' })],
            'run-004',
            '2026-01-01T00:00:00.000Z',
        );

        expect(observations).toHaveLength(2);
        expect(detector.analyze(observations).totalTests).toBe(2);
    });

    test('should handle empty history', () => {
        const analysis = detector.analyze([]);

        expect(analysis.totalTests).toBe(0);
        expect(analysis.metrics).toEqual([]);
        expect(analysis.recommendations).toEqual([]);
    });
});
