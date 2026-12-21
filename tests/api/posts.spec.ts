import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('Posts API', () => {
    test(
        'should retrieve a post by ID',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-001' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ apiUtils }) => {
            const response = await apiUtils.get('/posts/1');

            expect(response.status()).toBe(200);

            const body = await response.json();

            expect(body).toMatchObject({
                id: 1,
                userId: 1,
                title: expect.any(String),
                body: expect.any(String),
            });
        },
    );

    test(
        'should create a post',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-002' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ apiUtils }) => {
            const response = await apiUtils.post('/posts', {
                data: {
                    title: 'Playwright API Test',
                    body: 'Testing API using Playwright',
                    userId: 1,
                },
            });

            expect(response.status()).toBe(201);

            const body = await response.json();

            expect(body).toMatchObject({
                title: 'Playwright API Test',
                body: 'Testing API using Playwright',
                userId: 1,
            });
        },
    );

    test(
        'should return not found for an unknown post',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-006' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ apiUtils }) => {
            const response = await apiUtils.get('/posts/999999');

            expect(response.status()).toBe(404);
        },
    );
});
