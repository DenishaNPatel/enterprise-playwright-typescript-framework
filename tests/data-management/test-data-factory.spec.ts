import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('TestDataFactory - Generated Test Data', () => {
    test('should generate a valid user with unique email', async ({ testDataFactory }) => {
        const user = testDataFactory.createUser();

        expect(user.name).toContain('QA User');
        expect(user.email).toMatch(/^qa-.+@example\.test$/);
        expect(user.role).toBe('tester');
    });

    test('should generate unique users in a batch', async ({ testDataFactory }) => {
        const users = testDataFactory.createUsers(20);

        expect(users).toHaveLength(20);
        expect(new Set(users.map((user) => user.email)).size).toBe(20);
    });

    test('should support user overrides', async ({ testDataFactory }) => {
        const user = testDataFactory.createUser({
            name: 'Custom QA User',
            role: 'admin',
        });

        expect(user.name).toBe('Custom QA User');
        expect(user.role).toBe('admin');
        expect(user.email).toContain('@example.test');
    });

    test('should generate unique products', async ({ testDataFactory }) => {
        const products = testDataFactory.createProducts(10);

        expect(products).toHaveLength(10);
        expect(new Set(products.map((product) => product.sku)).size).toBe(10);
    });

    test('should reject invalid batch sizes', async ({ testDataFactory }) => {
        expect(() => testDataFactory.createUsers(0)).toThrow();
        expect(() => testDataFactory.createProducts(1001)).toThrow();
    });
});

import { TestDataLifecycleManager } from '../../src/utils/test-data/TestDataLifecycleManager';

test.describe('TestDataLifecycleManager - Cleanup', () => {
    test('should execute cleanup actions in reverse order', async () => {
        const lifecycle = new TestDataLifecycleManager();
        const executionOrder: number[] = [];

        lifecycle.registerCleanup(() => {
            executionOrder.push(1);
        });
        lifecycle.registerCleanup(() => {
            executionOrder.push(2);
        });
        lifecycle.registerCleanup(() => {
            executionOrder.push(3);
        });

        await lifecycle.cleanup();

        expect(executionOrder).toEqual([3, 2, 1]);

        // Cleanup must be idempotent.
        await lifecycle.cleanup();

        expect(executionOrder).toEqual([3, 2, 1]);
    });

    test('should reject cleanup registration after cleanup', async () => {
        const lifecycle = new TestDataLifecycleManager();

        await lifecycle.cleanup();

        expect(() => lifecycle.registerCleanup(() => undefined)).toThrow(
            'Cannot register cleanup after lifecycle cleanup has started.',
        );
    });

    test('should report cleanup failures while continuing remaining actions', async () => {
        const lifecycle = new TestDataLifecycleManager();
        const executionOrder: number[] = [];

        lifecycle.registerCleanup(() => {
            executionOrder.push(1);
        });
        lifecycle.registerCleanup(() => {
            throw new Error('Simulated cleanup failure');
        });
        lifecycle.registerCleanup(() => {
            executionOrder.push(3);
        });
        await expect(lifecycle.cleanup()).rejects.toThrow(
            'One or more test-data cleanup actions failed.',
        );

        expect(executionOrder).toEqual([3, 1]);
    });
});
