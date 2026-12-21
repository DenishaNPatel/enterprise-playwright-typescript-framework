import path from 'node:path';

import { z } from 'zod';

const databaseConfigSchema = z.object({
    DATABASE_ENABLED: z.enum(['true', 'false']).default('true'),

    DATABASE_TYPE: z.literal('sqlite').default('sqlite'),

    DATABASE_PATH: z.string().min(1).default('./test-results/database'),

    DATABASE_TIMEOUT: z.coerce.number().int().positive().default(5000),

    DATABASE_FOREIGN_KEYS: z.enum(['true', 'false']).default('true'),
});

export interface DatabaseConfig {
    enabled: boolean;
    type: 'sqlite';
    databasePath: string;
    timeout: number;
    foreignKeys: boolean;
}

export class DatabaseConfigManager {
    static getConfig(): Readonly<DatabaseConfig> {
        const result = databaseConfigSchema.safeParse(process.env);

        if (!result.success) {
            throw new Error(`Invalid database configuration: ${result.error.message}`);
        }

        const raw = result.data;

        return Object.freeze({
            enabled: raw.DATABASE_ENABLED === 'true',
            type: raw.DATABASE_TYPE,
            databasePath: path.resolve(raw.DATABASE_PATH),
            timeout: raw.DATABASE_TIMEOUT,
            foreignKeys: raw.DATABASE_FOREIGN_KEYS === 'true',
        });
    }
}
