import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('Parallel Execution Isolation', () => {
    test('should generate a unique execution identifier', async ({ executionContext }) => {
        expect(executionContext.executionId).toBeTruthy();

        expect(executionContext.testId).toBeTruthy();

        expect(executionContext.workerIndex).toBeGreaterThanOrEqual(0);
    });

    test('should allocate an isolated resource directory', async ({
        resourceIsolation,
        executionContext,
    }) => {
        expect(resourceIsolation.getDirectory()).toContain(executionContext.executionId);

        expect(resourceIsolation.getResourcePath('sample.json')).toContain(
            executionContext.executionId,
        );
    });

    test('should reject resource path traversal', async ({ resourceIsolation }) => {
        expect(() => resourceIsolation.getResourcePath('../outside.json')).toThrow(
            'Invalid resource file name.',
        );

        expect(() => resourceIsolation.getResourcePath('..\\outside.json')).toThrow(
            'Invalid resource file name.',
        );
    });

    test('should maintain isolated database records', async ({ database, executionContext }) => {
        database.execute(`
            CREATE TABLE isolation_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                execution_id TEXT NOT NULL UNIQUE
            )
        `);

        database.execute('INSERT INTO isolation_users (execution_id) VALUES (?)', [
            executionContext.executionId,
        ]);

        const rows = database.queryAll('SELECT * FROM isolation_users');

        expect(rows).toHaveLength(1);

        expect(rows[0].execution_id).toBe(executionContext.executionId);
    });
});
