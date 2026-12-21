import { test, expect } from '../../src/fixtures/testFixtures';
import { CreatePostRequest, Post } from '../../src/api/types/Post';
import { postSchema } from '../../src/api/schemas/post.schema';
import { schemaValidator } from '../../src/api/utils/SchemaValidator';

test.describe('Posts API - CRUD operations', () => {
    const newPost: CreatePostRequest = {
        title: 'Playwright API Automation',
        body: 'Testing CRUD operations using TypeScript',
        userId: 1,
    };

    test(
        'should create a post',
        {
            tag: ['@regression', '@write'],
            annotation: [
                { type: 'requirement', description: 'TO-API-002' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ postsApi }) => {
            const response = await postsApi.create(newPost);

            expect(response.status).toBe(201);
            expect(response.data.title).toBe(newPost.title);
            expect(response.data.body).toBe(newPost.body);
            expect(response.data.userId).toBe(newPost.userId);

            schemaValidator.assertValid<Post>(postSchema, response.data);
        },
    );

    test(
        'should retrieve a post',
        {
            tag: ['@smoke', '@read-only'],
            annotation: [
                { type: 'requirement', description: 'TO-API-001' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ postsApi }) => {
            const response = await postsApi.getById(1);

            expect(response.status).toBe(200);
            expect(response.data.id).toBe(1);

            schemaValidator.assertValid<Post>(postSchema, response.data);
        },
    );

    test(
        'should update a post',
        {
            tag: ['@regression', '@write'],
            annotation: [
                { type: 'requirement', description: 'TO-API-003' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'Medium' },
            ],
        },
        async ({ postsApi }) => {
            const updatePayload = {
                id: 1,
                title: 'Updated Playwright Post',
                body: 'Updated post body',
                userId: 1,
            };

            const response = await postsApi.update(1, updatePayload);

            expect(response.status).toBe(200);
            expect(response.data.id).toBe(1);
            expect(response.data.title).toBe(updatePayload.title);

            schemaValidator.assertValid<Post>(postSchema, response.data);
        },
    );

    test(
        'should partially update a post',
        {
            tag: ['@regression', '@write'],
            annotation: [
                { type: 'requirement', description: 'TO-API-004' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'Medium' },
            ],
        },
        async ({ postsApi }) => {
            const response = await postsApi.patch(1, {
                title: 'Partially Updated Title',
            });

            expect(response.status).toBe(200);
            expect(response.data.title).toBe('Partially Updated Title');
        },
    );

    test(
        'should delete a post',
        {
            tag: ['@regression', '@write'],
            annotation: [
                { type: 'requirement', description: 'TO-API-005' },
                { type: 'feature', description: 'Posts API' },
                { type: 'priority', description: 'Medium' },
            ],
        },
        async ({ postsApi }) => {
            const response = await postsApi.delete(1);

            expect(response.status).toBe(200);
        },
    );
});
