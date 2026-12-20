import { JSONSchemaType } from 'ajv';
import { Comment } from '../types/Comment';

export const commentSchema: JSONSchemaType<Comment> = {
    type: 'object',
    properties: {
        id: { type: 'integer' },
        postId: { type: 'integer' },
        name: { type: 'string' },
        email: { type: 'string' },
        body: { type: 'string' },
    },
    required: ['id', 'postId', 'name', 'email', 'body'],
    additionalProperties: true,
};
