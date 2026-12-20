import { test, expect } from '../../src/fixtures/testFixtures';

import { postSchema } from '../../src/api/schemas/post.schema';
import { schemaValidator } from '../../src/api/utils/SchemaValidator';
import { Post } from '../../src/api/types/Post';

test.describe('Posts API - JSON Schema validation', () => {
    test('should validate a valid post response', async ({ postsApi }) => {
        const response = await postsApi.getById(1);

        expect(response.status).toBe(200);

        expect(schemaValidator.isValid<Post>(postSchema, response.data)).toBe(true);
    });

    test('should reject a response with missing required fields', () => {
        const invalidPost = {
            id: 1,
            title: 'Invalid post',
        };

        expect(schemaValidator.isValid<Post>(postSchema, invalidPost)).toBe(false);
    });

    test('should reject a response with incorrect field types', () => {
        const invalidPost = {
            id: 'one',
            title: 'Invalid post',
            body: 'Invalid body',
            userId: 1,
        };

        expect(schemaValidator.isValid<Post>(postSchema, invalidPost)).toBe(false);
    });
});
