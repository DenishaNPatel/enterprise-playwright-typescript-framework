import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('Posts API - Request chaining', () => {
    test(
        'should retrieve user, posts and related comments',
        {
            annotation: [
                { type: 'requirement', description: 'TO-API-009' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'Medium' },
            ],
        },
        async ({ usersApi, postsApi, commentsApi }) => {
            // Request 1: retrieve user
            const userResponse = await usersApi.getById(1);

            expect(userResponse.status).toBe(200);

            const userId = userResponse.data.id;

            // Request 2: use user ID from previous response
            const postsResponse = await postsApi.getByUserId(userId);

            expect(postsResponse.status).toBe(200);
            expect(postsResponse.data.length).toBeGreaterThan(0);

            const postId = postsResponse.data[0].id;

            // Request 3: use post ID from previous response
            const commentsResponse = await commentsApi.getByPostId(postId);

            expect(commentsResponse.status).toBe(200);
            expect(commentsResponse.data.length).toBeGreaterThan(0);

            // Verify the relationship across all three responses
            expect(postsResponse.data[0].userId).toBe(userId);

            for (const comment of commentsResponse.data) {
                expect(comment.postId).toBe(postId);
            }
        },
    );
});
