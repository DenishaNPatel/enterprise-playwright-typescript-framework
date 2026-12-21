import { test, expect } from '@playwright/test';

import { ExecutionContextFactory, ResourceIsolationManager } from '../../src/execution';

test.describe('Execution Context Factory', () => {
    test('should generate unique identifiers', () => {
        const first = ExecutionContextFactory.create('chromium', 0, 0, 'test-1', 0);

        const second = ExecutionContextFactory.create('chromium', 0, 0, 'test-1', 0);

        expect(first.executionId).not.toBe(second.executionId);
    });

    test('should preserve worker and retry information', () => {
        const context = ExecutionContextFactory.create('chromium', 3, 1, 'test-2', 2);

        expect(context.projectName).toBe('chromium');
        expect(context.workerIndex).toBe(3);
        expect(context.parallelIndex).toBe(1);
        expect(context.testId).toBe('test-2');
        expect(context.retry).toBe(2);
    });

    test('should isolate resources between executions', () => {
        const first = ExecutionContextFactory.create('chromium', 0, 0, 'test-1', 0);

        const second = ExecutionContextFactory.create('chromium', 1, 1, 'test-2', 0);

        const firstManager = new ResourceIsolationManager(
            './test-results/isolated-resources',
            first,
        );

        const secondManager = new ResourceIsolationManager(
            './test-results/isolated-resources',
            second,
        );

        expect(firstManager.getDirectory()).not.toBe(secondManager.getDirectory());
    });
});
