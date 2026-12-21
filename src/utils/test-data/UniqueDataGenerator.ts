import { randomUUID } from 'node:crypto';

export class UniqueDataGenerator {
    static uniqueId(prefix = 'test'): string {
        return `${prefix}-${randomUUID()}`;
    }

    static uniqueEmail(domain = 'example.test'): string {
        if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) {
            throw new Error('Invalid email domain.');
        }

        return `qa-${randomUUID()}@${domain}`;
    }

    static uniqueUsername(prefix = 'qa_user'): string {
        return `${prefix}_${randomUUID().replace(/-/g, '')}`;
    }
}
