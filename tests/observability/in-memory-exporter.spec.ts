import { ROOT_CONTEXT, SpanKind, SpanStatusCode, trace } from '@opentelemetry/api';

import {
    BasicTracerProvider,
    InMemorySpanExporter,
    SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base';

import type { ReadableSpan } from '@opentelemetry/sdk-trace-base';

import { test, expect } from '@playwright/test';

test.describe('OpenTelemetry In-Memory Span Exporter', () => {
    let exporter: InMemorySpanExporter;
    let provider: BasicTracerProvider;

    test.beforeEach(() => {
        exporter = new InMemorySpanExporter();

        provider = new BasicTracerProvider({
            spanProcessors: [new SimpleSpanProcessor(exporter)],
        });
    });

    test.afterEach(async () => {
        await provider.shutdown();
        exporter.reset();
    });

    test('should export completed spans', async () => {
        const tracer = provider.getTracer('observability-test');

        const span = tracer.startSpan('test.export');

        span.setAttribute('test.name', 'export-validation');

        span.end();

        await provider.forceFlush();

        const spans = exporter.getFinishedSpans();

        expect(spans).toHaveLength(1);
        expect(spans[0].name).toBe('test.export');

        expect(spans[0].attributes['test.name']).toBe('export-validation');
    });

    test('should preserve parent-child span relationships', async () => {
        const tracer = provider.getTracer('observability-test');

        const parentSpan = tracer.startSpan('test.parent');

        const parentContext = trace.setSpan(ROOT_CONTEXT, parentSpan);

        const childSpan = tracer.startSpan(
            'test.child',
            {
                kind: SpanKind.CLIENT,
                attributes: {
                    'http.request.method': 'GET',
                    'server.address': 'jsonplaceholder.typicode.com',
                },
            },
            parentContext,
        );

        childSpan.end();
        parentSpan.end();

        await provider.forceFlush();

        const spans = exporter.getFinishedSpans();

        expect(spans).toHaveLength(2);

        const exportedParent = spans.find((span) => span.name === 'test.parent');

        const exportedChild = spans.find((span) => span.name === 'test.child');

        expect(exportedParent).toBeDefined();
        expect(exportedChild).toBeDefined();

        expect(exportedChild?.spanContext().traceId).toBe(exportedParent?.spanContext().traceId);

        expect(exportedChild?.parentSpanContext?.spanId).toBe(exportedParent?.spanContext().spanId);

        expect(exportedChild?.kind).toBe(SpanKind.CLIENT);

        expect(exportedChild?.attributes['http.request.method']).toBe('GET');

        expect(exportedChild?.attributes['server.address']).toBe('jsonplaceholder.typicode.com');
    });

    test('should export exception and error status', async () => {
        const tracer = provider.getTracer('observability-test');

        const span = tracer.startSpan('test.error');

        const error = new Error('Simulated API failure');

        span.recordException(error);

        span.setAttribute('error.type', error.name);

        span.setStatus({
            code: SpanStatusCode.ERROR,
            message: error.message,
        });

        span.end();

        await provider.forceFlush();

        const spans: ReadableSpan[] = exporter.getFinishedSpans();

        expect(spans).toHaveLength(1);

        expect(spans[0].status.code).toBe(SpanStatusCode.ERROR);

        expect(spans[0].status.message).toBe('Simulated API failure');

        expect(spans[0].attributes['error.type']).toBe('Error');

        expect(spans[0].events.length).toBeGreaterThan(0);
    });

    test('should export multiple independent traces', async () => {
        const tracer = provider.getTracer('observability-test');

        const firstSpan = tracer.startSpan('test.first-trace');

        const secondSpan = tracer.startSpan('test.second-trace');

        firstSpan.end();
        secondSpan.end();

        await provider.forceFlush();

        const spans = exporter.getFinishedSpans();

        expect(spans).toHaveLength(2);

        expect(spans[0].spanContext().traceId).not.toBe(spans[1].spanContext().traceId);
    });
});
