import path from 'node:path';
import { z } from 'zod';

import { TestDataManager } from '../TestDataManager';

export type TestEnvironment = 'qa' | 'staging' | 'production';

export class EnvironmentTestDataManager {
    private readonly manager: TestDataManager;

    constructor(private readonly environment: TestEnvironment) {
        this.manager = new TestDataManager(path.join('test-data', 'environments', environment));
    }

    load<T>(fileName: string, schema: z.ZodType<T>): T {
        return this.manager.load(fileName, schema);
    }

    getEnvironment(): TestEnvironment {
        return this.environment;
    }

    assertMutationAllowed(): void {
        if (this.environment === 'production') {
            throw new Error('Test-data mutation is prohibited in production.');
        }
    }
}
