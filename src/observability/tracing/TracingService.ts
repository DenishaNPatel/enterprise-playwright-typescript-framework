import {
    trace,
    ROOT_CONTEXT,
    SpanKind,
    SpanStatusCode,
    type Tracer,
    type Span,
    type Attributes,
} from '@opentelemetry/api';

import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';

import {
    ConsoleSpanExporter,
    SimpleSpanProcessor,
    type SpanExporter,
} from '@opentelemetry/sdk-trace-base';

import { TracingConfigManager } from './TracingConfig';

export class TracingService {
    private static provider: NodeTracerProvider | undefined;
    private static tracer: Tracer | undefined;
    private static registered = false;

    static initialize(): void {
        if (this.tracer) {
            return;
        }

        const config = TracingConfigManager.getConfig();

        if (!config.enabled) {
            this.tracer = trace.getTracer(config.serviceName);
            return;
        }

        const spanProcessors =
            config.exportMode === 'console'
                ? [new SimpleSpanProcessor(new ConsoleSpanExporter())]
                : [];

        this.provider = new NodeTracerProvider({
            spanProcessors,
        });

        this.provider.register();
        this.registered = true;

        this.tracer = this.provider.getTracer(config.serviceName);
    }

    /**
     * Initializes an isolated provider with a custom exporter.
     * Intended for automated observability integration tests.
     */
    static initializeWithExporter(exporter: SpanExporter): void {
        if (this.tracer || this.provider) {
            throw new Error(
                'TracingService is already initialized. Shut it down before configuring another exporter.',
            );
        }

        const config = TracingConfigManager.getConfig();

        this.provider = new NodeTracerProvider({
            spanProcessors: [new SimpleSpanProcessor(exporter)],
        });

        // Deliberately do not register this provider globally.
        // Spans use explicit parent contexts.
        this.tracer = this.provider.getTracer(config.serviceName);
    }

    static startTestSpan(name: string, attributes: Attributes): Span {
        this.initialize();

        if (!this.tracer) {
            throw new Error('Unable to initialize the OpenTelemetry tracer.');
        }

        return this.tracer.startSpan(
            name,
            {
                kind: SpanKind.INTERNAL,
                attributes,
            },
            ROOT_CONTEXT,
        );
    }

    static async withSpan<T>(
        name: string,
        attributes: Attributes,
        operation: (span: Span) => Promise<T>,
        kind: SpanKind = SpanKind.INTERNAL,
        parentSpan?: Span,
    ): Promise<T> {
        this.initialize();

        const tracer = this.tracer;

        if (!tracer) {
            throw new Error('TracingService is not initialized.');
        }

        const parentContext = parentSpan ? trace.setSpan(ROOT_CONTEXT, parentSpan) : ROOT_CONTEXT;

        return tracer.startActiveSpan(
            name,
            {
                kind,
                attributes,
            },
            parentContext,
            async (span: Span): Promise<T> => {
                try {
                    return await operation(span);
                } catch (error) {
                    span.recordException(error instanceof Error ? error : String(error));

                    span.setStatus({
                        code: SpanStatusCode.ERROR,
                        message: error instanceof Error ? error.message : 'Unknown error',
                    });

                    span.setAttribute(
                        'error.type',
                        error instanceof Error ? error.name : 'UnknownError',
                    );

                    throw error;
                } finally {
                    span.end();
                }
            },
        );
    }

    static async flush(): Promise<void> {
        await this.provider?.forceFlush();
    }

    /**
     * Flushes and shuts down the current provider.
     * Always resets static references, even if shutdown fails.
     */
    static async shutdown(): Promise<void> {
        const provider = this.provider;
        const wasRegistered = this.registered;

        // Reset references immediately to prevent stale lifecycle state.
        this.provider = undefined;
        this.tracer = undefined;
        this.registered = false;

        try {
            if (provider) {
                try {
                    await provider.forceFlush();
                } finally {
                    await provider.shutdown();
                }
            }
        } finally {
            if (wasRegistered) {
                trace.disable();
            }
        }
    }
}
