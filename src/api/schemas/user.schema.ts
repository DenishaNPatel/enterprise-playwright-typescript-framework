import { JSONSchemaType } from 'ajv';
import { User } from '../types/User';

export const userSchema: JSONSchemaType<User> = {
    type: 'object',
    properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        username: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string', nullable: true },
        website: { type: 'string', nullable: true },
    },
    required: ['id', 'name', 'username', 'email'],
    additionalProperties: true,
};
