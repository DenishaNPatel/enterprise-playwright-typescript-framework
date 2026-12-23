import { test, expect } from '@playwright/test';

import { Logger, redactSensitiveData } from '../../src/utils/Logger';

import { ExecutionContextFactory } from '../../src/execution';

test.describe('Advanced Logger', () => {
    test('should redact sensitive object properties', () => {
        const input = {
            username: 'test-user',
            password: 'secret-password',
            nested: {
                accessToken: 'secret-token',
                apiKey: 'secret-api-key',
            },
        };

        const result = redactSensitiveData(input) as Record<string, unknown>;

        expect(result.username).toBe('test-user');
        expect(result.password).toBe('[REDACTED]');

        expect(result.nested).toEqual({
            accessToken: '[REDACTED]',
            apiKey: '[REDACTED]',
        });
    });

    test('should redact credentials embedded in strings', () => {
        const result = redactSensitiveData('Authorization: Bearer abc123 password=my-secret');

        expect(result).not.toContain('abc123');
        expect(result).not.toContain('my-secret');
        expect(result).toContain('[REDACTED]');
    });

    test('should preserve non-sensitive metadata', () => {
        const result = redactSensitiveData({
            project: 'chromium',
            workerIndex: 2,
            retry: 1,
            durationMs: 1500,
        });

        expect(result).toEqual({
            project: 'chromium',
            workerIndex: 2,
            retry: 1,
            durationMs: 1500,
        });
    });

    test('should expose execution context inside an asynchronous operation', async () => {
        const context = ExecutionContextFactory.create('chromium', 2, 1, 'test-123', 1);

        await Logger.runWithContext(context, async () => {
            await Promise.resolve();

            const currentContext = Logger.getContext();

            expect(currentContext).toEqual(context);
            expect(currentContext?.executionId).toBe(context.executionId);
        });
    });

    test('should isolate execution contexts between concurrent operations', async () => {
        const firstContext = ExecutionContextFactory.create('chromium', 0, 0, 'test-1', 0);

        const secondContext = ExecutionContextFactory.create('firefox', 1, 1, 'test-2', 1);

        const [firstResult, secondResult] = await Promise.all([
            Logger.runWithContext(firstContext, async () => {
                await new Promise((resolve) => setTimeout(resolve, 20));

                return Logger.getContext();
            }),

            Logger.runWithContext(secondContext, async () => {
                await new Promise((resolve) => setTimeout(resolve, 5));

                return Logger.getContext();
            }),
        ]);

        expect(firstResult?.executionId).toBe(firstContext.executionId);
        expect(secondResult?.executionId).toBe(secondContext.executionId);

        expect(firstResult?.projectName).toBe('chromium');
        expect(secondResult?.projectName).toBe('firefox');
    });

    test('should not leak execution context outside its asynchronous scope', async () => {
        const context = ExecutionContextFactory.create('chromium', 0, 0, 'test-3', 0);

        await Logger.runWithContext(context, async () => {
            expect(Logger.getContext()?.executionId).toBe(context.executionId);
        });

        expect(Logger.getContext()).toBeUndefined();
    });

    test('should support all existing logging methods', () => {
        expect(() => Logger.info('Logger info validation')).not.toThrow();

        expect(() => Logger.warn('Logger warning validation')).not.toThrow();

        expect(() => Logger.debug('Logger debug validation')).not.toThrow();

        expect(() =>
            Logger.error('Logger error validation', new Error('Test error')),
        ).not.toThrow();
    });
});
