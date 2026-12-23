import { context, trace, isSpanContextValid } from '@opentelemetry/api';
import type { Span } from '@opentelemetry/api';

export interface TraceCorrelation {
    traceId: string;
    spanId: string;
    traceFlags: number;
}

let activeTestSpan: Span | undefined;

export class TraceContext {
    static setTestSpan(span: Span): void {
        activeTestSpan = span;
    }

    static clearTestSpan(span: Span): void {
        if (activeTestSpan === span) {
            activeTestSpan = undefined;
        }
    }

    static getTestSpan(): Span | undefined {
        return activeTestSpan;
    }

    static getCurrent(): TraceCorrelation | undefined {
        const span = trace.getSpan(context.active()) ?? activeTestSpan;

        if (!span) {
            return undefined;
        }

        const spanContext = span.spanContext();

        if (!isSpanContextValid(spanContext)) {
            return undefined;
        }

        return {
            traceId: spanContext.traceId,
            spanId: spanContext.spanId,
            traceFlags: spanContext.traceFlags,
        };
    }
}
