import { test, expect } from '../../src/fixtures/testFixtures';
import { Logger } from '../../src/utils/Logger';

test('should propagate execution context into the test body', async ({ executionContext }) => {
    const current = Logger.getContext();

    expect(current).toBeDefined();
    expect(current?.executionId).toBe(executionContext.executionId);
    expect(current?.testId).toBe(executionContext.testId);
    expect(current?.workerIndex).toBe(executionContext.workerIndex);
    expect(current?.retry).toBe(executionContext.retry);
});
