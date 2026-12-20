import { JSONSchemaType } from 'ajv';
import { Post } from '../types/Post';

export const postSchema: JSONSchemaType<Post> = {
    type: 'object',
    properties: {
        id: { type: 'integer' },
        title: { type: 'string' },
        body: { type: 'string' },
        userId: { type: 'integer' },
    },
    required: ['id', 'title', 'body', 'userId'],
    additionalProperties: true,
};

export const postListSchema: JSONSchemaType<Post[]> = {
    type: 'array',
    items: postSchema,
};
