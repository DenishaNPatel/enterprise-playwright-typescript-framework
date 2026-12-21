import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('Posts API - Negative scenarios', () => {
    test(
        'should return 404 for a non-existing post',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-006' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ postsApi }) => {
            const response = await postsApi.getById(999999);

            expect(response.status).toBe(404);
        },
    );

    test(
        'should reject a create request with an empty title',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-007' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ postsApi }) => {
            const invalidPayload = {
                title: '',
                body: 'Post body',
                userId: 1,
            };

            await expect(postsApi.create(invalidPayload)).rejects.toThrow();
        },
    );

    test(
        'should reject a create request with an invalid user ID',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-007' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ postsApi }) => {
            const invalidPayload = {
                title: 'Invalid user',
                body: 'Post body',
                userId: 0,
            };

            await expect(postsApi.create(invalidPayload)).rejects.toThrow();
        },
    );
});
