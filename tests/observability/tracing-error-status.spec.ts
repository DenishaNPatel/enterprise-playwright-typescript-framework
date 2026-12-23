import { SpanKind, SpanStatusCode } from '@opentelemetry/api';
import type { Span } from '@opentelemetry/api';
import type { ReadableSpan } from '@opentelemetry/sdk-trace-base';

import { test, expect } from '../../src/fixtures/testFixtures';
import { TracingService } from '../../src/observability/tracing/TracingService';

test.describe('Tracing Error Status', () => {
    test('should record error status when an operation fails', async ({ testTrace }) => {
        let failedSpan: Span | undefined;

        const operation = TracingService.withSpan(
            'test.error-status',
            {},
            async (span) => {
                failedSpan = span;

                throw new Error('Simulated tracing failure');
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        await expect(operation).rejects.toThrow('Simulated tracing failure');

        expect(failedSpan).toBeDefined();

        const recordedSpan = failedSpan as unknown as ReadableSpan;

        expect(recordedSpan.status.code).toBe(SpanStatusCode.ERROR);

        expect(recordedSpan.status.message).toBe('Simulated tracing failure');

        expect(recordedSpan.attributes['error.type']).toBe('Error');

        expect(failedSpan?.isRecording()).toBe(false);
    });

    test('should record unknown thrown values', async ({ testTrace }) => {
        let failedSpan: Span | undefined;

        const operation = TracingService.withSpan(
            'test.unknown-error',
            {},
            async (span) => {
                failedSpan = span;

                throw 'Simulated failure';
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        await expect(operation).rejects.toBe('Simulated failure');

        expect(failedSpan).toBeDefined();

        const recordedSpan = failedSpan as unknown as ReadableSpan;

        expect(recordedSpan.status.code).toBe(SpanStatusCode.ERROR);
        expect(recordedSpan.status.message).toBe('Unknown error');
        expect(recordedSpan.attributes['error.type']).toBe('UnknownError');

        expect(failedSpan?.isRecording()).toBe(false);
    });
});
