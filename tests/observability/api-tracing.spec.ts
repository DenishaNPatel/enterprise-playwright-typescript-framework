import { SpanKind, SpanStatusCode, type Span } from '@opentelemetry/api';

import type { APIRequestContext, APIResponse } from '@playwright/test';

import { InMemorySpanExporter, type ReadableSpan } from '@opentelemetry/sdk-trace-base';

import { test, expect } from '@playwright/test';

import { ApiClient } from '../../src/api/ApiClient';

import { TracingService, TraceContext } from '../../src/observability/tracing';

import type { ApiRequestSpec } from '../../src/api/types/ApiRequestSpec';

test.describe('API Client OpenTelemetry Instrumentation', () => {
    let exporter: InMemorySpanExporter;
    let parentSpan: Span | undefined;
    let parentSpanEnded = false;

    const createMockResponse = (status: number, body: string): APIResponse => {
        return {
            status: () => status,
            ok: () => status >= 200 && status < 300,
            headers: () => ({
                'content-type': 'application/json',
            }),
            text: async () => body,
        } as unknown as APIResponse;
    };

    const createApiClient = (response: APIResponse): ApiClient => {
        const requestContext = {
            fetch: async () => response,
        } as unknown as APIRequestContext;

        return new ApiClient(
            requestContext,
            'https://api.example.test',
            undefined,
            () => undefined,
        );
    };

    const createRequestSpec = (endpoint: string, method = 'GET'): ApiRequestSpec => {
        return {
            endpoint,
            method,
        } as ApiRequestSpec;
    };

    const getExportedSpans = (): ReadableSpan[] => {
        return exporter.getFinishedSpans();
    };

    test.beforeEach(async () => {
        // Ensure a clean tracing lifecycle for every test.
        await TracingService.shutdown();

        exporter = new InMemorySpanExporter();
        parentSpan = undefined;
        parentSpanEnded = false;

        TracingService.initializeWithExporter(exporter);

        parentSpan = TracingService.startTestSpan('test.execution', {
            'test.name': 'api-tracing-integration',
        });

        TraceContext.setTestSpan(parentSpan);
    });

    test.afterEach(async () => {
        try {
            if (parentSpan) {
                if (!parentSpanEnded) {
                    parentSpan.end();
                    parentSpanEnded = true;
                }

                TraceContext.clearTestSpan(parentSpan);
            }

            await TracingService.flush();
        } finally {
            await TracingService.shutdown();

            exporter.reset();
            parentSpan = undefined;
            parentSpanEnded = false;
        }
    });

    test('should create an API client span with HTTP attributes', async () => {
        const mockResponse = createMockResponse(
            200,
            JSON.stringify({
                id: 1,
                title: 'Test post',
            }),
        );

        const apiClient = createApiClient(mockResponse);

        const response = await apiClient.request(createRequestSpec('/posts/1'));

        expect(response.status).toBe(200);
        expect(response.ok).toBe(true);

        expect(response.data).toEqual({
            id: 1,
            title: 'Test post',
        });

        await TracingService.flush();

        const spans = getExportedSpans();

        const apiSpan = spans.find((span) => span.name === 'HTTP GET');

        expect(apiSpan).toBeDefined();
        expect(apiSpan?.kind).toBe(SpanKind.CLIENT);

        expect(apiSpan?.attributes['http.request.method']).toBe('GET');

        expect(apiSpan?.attributes['server.address']).toBe('api.example.test');

        expect(apiSpan?.attributes['http.response.status_code']).toBe(200);

        expect(apiSpan?.attributes['url.path']).toBe('/posts/1');

        expect(apiSpan?.status.code).toBe(SpanStatusCode.UNSET);
    });

    test('should preserve parent-child trace relationships', async () => {
        const apiClient = createApiClient(createMockResponse(200, '{"id":1}'));

        await apiClient.request(createRequestSpec('/posts/1'));

        // End the parent so the exporter can collect both spans.
        parentSpan?.end();
        parentSpanEnded = true;

        await TracingService.flush();

        const spans = getExportedSpans();

        // Temporary diagnostics to identify exporter/lifecycle issues.
        console.log(
            'Exported span names:',
            spans.map((span) => span.name),
        );

        console.log('Parent span context:', parentSpan?.spanContext());

        const parent = spans.find((span) => span.name === 'test.execution');

        const child = spans.find((span) => span.name === 'HTTP GET');

        expect(parent).toBeDefined();
        expect(child).toBeDefined();

        expect(child?.spanContext().traceId).toBe(parent?.spanContext().traceId);

        expect(child?.parentSpanContext?.spanId).toBe(parent?.spanContext().spanId);

        expect(child?.kind).toBe(SpanKind.CLIENT);
    });

    test('should record HTTP error responses', async () => {
        const apiClient = createApiClient(
            createMockResponse(
                500,
                JSON.stringify({
                    error: 'Internal server error',
                }),
            ),
        );

        const response = await apiClient.request(createRequestSpec('/posts'));

        expect(response.status).toBe(500);
        expect(response.ok).toBe(false);

        await TracingService.flush();

        const apiSpan = getExportedSpans().find((span) => span.name === 'HTTP GET');

        expect(apiSpan).toBeDefined();

        expect(apiSpan?.status.code).toBe(SpanStatusCode.ERROR);

        expect(apiSpan?.attributes['http.response.status_code']).toBe(500);

        expect(apiSpan?.attributes['error.type']).toBe('HttpError');
    });

    test('should record network exceptions', async () => {
        const requestContext = {
            fetch: async () => {
                throw new Error('Simulated network failure');
            },
        } as unknown as APIRequestContext;

        const apiClient = new ApiClient(
            requestContext,
            'https://api.example.test',
            undefined,
            () => undefined,
        );

        const operation = apiClient.request(createRequestSpec('/posts/1'));

        await expect(operation).rejects.toThrow('Simulated network failure');

        await TracingService.flush();

        const apiSpan = getExportedSpans().find((span) => span.name === 'HTTP GET');

        expect(apiSpan).toBeDefined();

        expect(apiSpan?.status.code).toBe(SpanStatusCode.ERROR);

        expect(apiSpan?.status.message).toBe('Simulated network failure');

        expect(apiSpan?.attributes['error.type']).toBe('Error');

        expect(apiSpan?.events.length).toBeGreaterThan(0);
    });

    test('should not expose authorization tokens or query parameters in span attributes', async () => {
        const requestContext = {
            fetch: async () => createMockResponse(200, '{"id":1}'),
        } as unknown as APIRequestContext;

        const apiClient = new ApiClient(
            requestContext,
            'https://api.example.test',
            undefined,
            () => undefined,
        );

        await apiClient.request(createRequestSpec('/posts/1?access_token=secret-value'));

        await TracingService.flush();

        const apiSpan = getExportedSpans().find((span) => span.name === 'HTTP GET');

        expect(apiSpan).toBeDefined();

        const attributes = JSON.stringify(apiSpan?.attributes);

        expect(attributes).not.toContain('secret-value');
        expect(attributes).not.toContain('access_token');
        expect(attributes).not.toContain('Authorization');
    });
});
