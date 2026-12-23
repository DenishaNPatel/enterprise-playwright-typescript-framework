import { isSpanContextValid } from '@opentelemetry/api';

import { test, expect } from '../../src/fixtures/testFixtures';
import { TraceContext } from '../../src/observability/tracing';

test('should create and correlate a valid test execution span', async ({
    testTrace,
    executionContext,
}) => {
    const spanContext = testTrace.spanContext();
    const correlation = TraceContext.getCurrent();

    expect(isSpanContextValid(spanContext)).toBe(true);
    expect(spanContext.traceId).toHaveLength(32);
    expect(spanContext.spanId).toHaveLength(16);
    expect(testTrace.isRecording()).toBe(true);

    expect(executionContext.executionId).toBeDefined();

    expect(correlation).toBeDefined();
    expect(correlation?.traceId).toBe(spanContext.traceId);
    expect(correlation?.spanId).toBe(spanContext.spanId);
});
