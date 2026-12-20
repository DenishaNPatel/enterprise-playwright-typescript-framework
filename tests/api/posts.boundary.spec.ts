import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('Posts API - Boundary scenarios', () => {
    test('should retrieve the first post', async ({ postsApi }) => {
        const response = await postsApi.getById(1);

        expect(response.status).toBe(200);
        expect(response.data.id).toBe(1);
    });

    test('should retrieve the last available post', async ({ postsApi }) => {
        const response = await postsApi.getById(100);

        expect(response.status).toBe(200);
        expect(response.data.id).toBe(100);
    });

    test('should return 404 for an ID beyond the available range', async ({ postsApi }) => {
        const response = await postsApi.getById(101);

        expect(response.status).toBe(404);
    });

    test('should return 404 for a zero post ID', async ({ postsApi }) => {
        const response = await postsApi.getById(0);

        expect(response.status).toBe(404);
    });
});
