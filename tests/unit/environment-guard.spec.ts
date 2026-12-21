import { test, expect } from '@playwright/test';

import { EnvironmentGuard } from '../../src/config/EnvironmentGuard';

test.describe(
    'EnvironmentGuard',
    {
        annotation: [
            { type: 'requirement', description: 'TO-UNIT-002' },
            { type: 'feature', description: 'Environment Guard' },
            { type: 'priority', description: 'High' },
        ],
    },
    () => {
        test('should identify production environment', () => {
            expect(EnvironmentGuard.isProduction('production')).toBe(true);
        });

        test('should identify QA environment as non-production', () => {
            expect(EnvironmentGuard.isProduction('qa')).toBe(false);
        });

        test('should identify staging environment as non-production', () => {
            expect(EnvironmentGuard.isProduction('staging')).toBe(false);
        });

        test('should block write operations in production', () => {
            expect(() => EnvironmentGuard.validateWriteOperation('production')).toThrow(
                'Write operations are prohibited in production.',
            );
        });

        test('should allow write operations in QA', () => {
            expect(() => EnvironmentGuard.validateWriteOperation('qa')).not.toThrow();
        });

        test('should allow write operations in staging', () => {
            expect(() => EnvironmentGuard.validateWriteOperation('staging')).not.toThrow();
        });
    },
);
