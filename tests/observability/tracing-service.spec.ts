import { isSpanContextValid, SpanKind } from '@opentelemetry/api';

import { test, expect } from '../../src/fixtures/testFixtures';
import { TracingService } from '../../src/observability/tracing/TracingService';
import { TraceContext } from '../../src/observability/tracing';

test.describe('Tracing Service', () => {
    test('should create a child span under the test span', async ({ testTrace }) => {
        const parentContext = testTrace.spanContext();

        await TracingService.withSpan(
            'test.child-span',
            {
                'test.operation': 'child-span',
            },
            async (span) => {
                const childContext = span.spanContext();

                expect(isSpanContextValid(childContext)).toBe(true);

                expect(childContext.traceId).toBe(parentContext.traceId);
                expect(childContext.spanId).not.toBe(parentContext.spanId);

                expect(span.isRecording()).toBe(true);
            },
            SpanKind.INTERNAL,
            testTrace,
        );
    });

    test('should return the operation result', async ({ testTrace }) => {
        const result = await TracingService.withSpan(
            'test.return-value',
            {},
            async () => {
                return 42;
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        expect(result).toBe(42);
    });

    test('should correlate logs with the active child span', async ({ testTrace }) => {
        await TracingService.withSpan(
            'test.correlation',
            {},
            async (span) => {
                const correlation = TraceContext.getCurrent();
                const spanContext = span.spanContext();

                expect(correlation).toBeDefined();
                expect(correlation?.traceId).toBe(spanContext.traceId);
                expect(correlation?.spanId).toBe(spanContext.spanId);
            },
            SpanKind.INTERNAL,
            testTrace,
        );
    });

    test('should restore test span correlation after child span completion', async ({
        testTrace,
    }) => {
        await TracingService.withSpan(
            'test.context-restoration',
            {},
            async () => {
                expect(TraceContext.getCurrent()?.traceId).toBe(testTrace.spanContext().traceId);
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        expect(TraceContext.getCurrent()?.spanId).toBe(testTrace.spanContext().spanId);
    });

    test('should end the span after successful execution', async ({ testTrace }) => {
        let completedSpan: import('@opentelemetry/api').Span | undefined;

        await TracingService.withSpan(
            'test.span-completion',
            {},
            async (span) => {
                completedSpan = span;

                expect(span.isRecording()).toBe(true);
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        expect(completedSpan?.isRecording()).toBe(false);
    });

    test('should propagate errors and end the failed span', async ({ testTrace }) => {
        let failedSpan: import('@opentelemetry/api').Span | undefined;

        const operation = TracingService.withSpan(
            'test.failed-operation',
            {},
            async (span) => {
                failedSpan = span;

                throw new Error('Simulated operation failure');
            },
            SpanKind.INTERNAL,
            testTrace,
        );

        await expect(operation).rejects.toThrow('Simulated operation failure');

        expect(failedSpan?.isRecording()).toBe(false);
    });
});
