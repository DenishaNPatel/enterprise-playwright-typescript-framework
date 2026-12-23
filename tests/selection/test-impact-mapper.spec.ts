import { test, expect } from '@playwright/test';

import { TestImpactMapper } from '../../src/selection/TestImpactMapper';

test.describe('Test Impact Mapper', () => {
    const mapper = new TestImpactMapper();

    test('should map API changes to API and integration tests', () => {
        const result = mapper.map(['src/api/ApiClient.ts']);

        expect(result.requiresFullSuite).toBe(false);
        expect(result.tests).toContain('tests/api');
        expect(result.tests).toContain('tests/integration');
        expect(result.tests).toContain('tests/data-driven');
    });

    test('should map login page changes to login tests', () => {
        const result = mapper.map(['src/pages/LoginPage.ts']);

        expect(result.tests).toContain('tests/ui/auth');
        expect(result.tests).toContain('tests/integration');
    });

    test('should map reporting changes to reporting tests', () => {
        const result = mapper.map(['src/reporting/analytics/ExecutionMetrics.ts']);

        expect(result.tests).toContain('tests/reporting');
    });

    test('should map observability changes to observability tests', () => {
        const result = mapper.map(['src/observability/TracingService.ts']);

        expect(result.tests).toContain('tests/observability');
    });

    test('should map database changes to database and data-management tests', () => {
        const result = mapper.map(['src/database/SQLiteClient.ts']);

        expect(result.tests).toContain('tests/database');
        expect(result.tests).toContain('tests/data-management');
        expect(result.tests).toContain('tests/data-driven');
    });

    test('should map selection changes to selection tests', () => {
        const result = mapper.map(['src/selection/IntelligentTestSelector.ts']);

        expect(result.tests).toContain('tests/selection');
    });

    test('should select a changed test file directly', () => {
        const result = mapper.map(['tests/api/posts.crud.spec.ts']);

        expect(result.tests).toContain('tests/api/posts.crud.spec.ts');
    });

    test('should filter API scope correctly', () => {
        const result = mapper.map(['src/api/ApiClient.ts'], 'api');

        expect(result.requiresFullSuite).toBe(false);
        expect(result.tests).toContain('tests/api');
        expect(result.tests).toContain('tests/data-driven');
        expect(result.tests).not.toContain('tests/integration');
    });

    test('should filter UI scope correctly', () => {
        const result = mapper.map(['src/pages/LoginPage.ts'], 'ui');

        expect(result.tests).toContain('tests/ui/auth');
        expect(result.tests).not.toContain('tests/integration');
    });

    test('should return an empty selection for an unaffected scope', () => {
        const result = mapper.map(['src/pages/LoginPage.ts'], 'api');

        expect(result.requiresFullSuite).toBe(false);
        expect(result.tests).toHaveLength(0);
    });

    test('should require full suite for framework configuration changes', () => {
        const result = mapper.map(['playwright.config.ts']);

        expect(result.requiresFullSuite).toBe(true);
    });

    test('should require full suite for CI workflow changes', () => {
        const result = mapper.map(['.github/workflows/playwright-tests.yml']);

        expect(result.requiresFullSuite).toBe(true);
    });

    test('should require full suite for unmapped source changes', () => {
        const result = mapper.map(['src/new-module/NewService.ts']);

        expect(result.requiresFullSuite).toBe(true);
    });

    test('should ignore documentation-only changes', () => {
        const result = mapper.map(['docs/README.md']);

        expect(result.requiresFullSuite).toBe(false);
        expect(result.tests).toHaveLength(0);
    });

    test('should normalize Windows paths', () => {
        const result = mapper.map(['src\\api\\ApiClient.ts']);

        expect(result.requiresFullSuite).toBe(false);
        expect(result.tests).toContain('tests/api');
    });

    test('should reject unsupported scopes', () => {
        const result = mapper.map(['src/api/ApiClient.ts'], 'invalid');

        expect(result.requiresFullSuite).toBe(true);
    });
});
