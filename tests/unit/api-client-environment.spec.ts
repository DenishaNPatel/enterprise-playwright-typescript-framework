import { test, expect } from '@playwright/test';
import { APIRequestContext, APIResponse } from '@playwright/test';

import { ApiClient } from '../../src/api/ApiClient';
import { EnvironmentGuard } from '../../src/config/EnvironmentGuard';

function createMockRequestContext() {
    let fetchCallCount = 0;

    const requestContext = {
        fetch: async () => {
            fetchCallCount++;

            return {
                text: async () => '{"id": 1}',
                status: () => 200,
                ok: () => true,
                headers: () => ({
                    'content-type': 'application/json',
                }),
            } as unknown as APIResponse;
        },
    } as unknown as APIRequestContext;

    return {
        requestContext,
        getFetchCallCount: () => fetchCallCount,
    };
}

test.describe(
    'ApiClient production write protection',
    {
        annotation: [
            { type: 'requirement', description: 'TO-UNIT-001' },
            { type: 'feature', description: 'API Environment Protection' },
            { type: 'priority', description: 'High' },
        ],
    },
    () => {
        test('should block all write operations in production before making a request', async () => {
            const { requestContext, getFetchCallCount } = createMockRequestContext();

            const client = new ApiClient(requestContext, 'https://example.test', undefined, () =>
                EnvironmentGuard.validateWriteOperation('production'),
            );

            const writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'] as const;

            for (const method of writeMethods) {
                await expect(
                    client.request({
                        method,
                        endpoint: '/posts',
                    }),
                ).rejects.toThrow('Write operations are prohibited in production.');
            }

            expect(getFetchCallCount()).toBe(0);
        });

        test('should allow read-only GET requests in production', async () => {
            const { requestContext, getFetchCallCount } = createMockRequestContext();

            let guardCalled = false;

            const client = new ApiClient(requestContext, 'https://example.test', undefined, () => {
                guardCalled = true;
                EnvironmentGuard.validateWriteOperation('production');
            });

            const response = await client.request<{ id: number }>({
                method: 'GET',
                endpoint: '/posts/1',
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({ id: 1 });
            expect(guardCalled).toBe(false);
            expect(getFetchCallCount()).toBe(1);
        });

        test('should allow write operations in QA', async () => {
            const { requestContext, getFetchCallCount } = createMockRequestContext();

            const client = new ApiClient(requestContext, 'https://example.test', undefined, () =>
                EnvironmentGuard.validateWriteOperation('qa'),
            );

            const response = await client.request({
                method: 'POST',
                endpoint: '/posts',
                data: { title: 'Test post' },
            });

            expect(response.status).toBe(200);
            expect(getFetchCallCount()).toBe(1);
        });

        test('should allow write operations in staging', async () => {
            const { requestContext, getFetchCallCount } = createMockRequestContext();

            const client = new ApiClient(requestContext, 'https://example.test', undefined, () =>
                EnvironmentGuard.validateWriteOperation('staging'),
            );

            const response = await client.request({
                method: 'POST',
                endpoint: '/posts',
                data: { title: 'Test post' },
            });

            expect(response.status).toBe(200);
            expect(getFetchCallCount()).toBe(1);
        });
    },
);
