import { test, expect } from '../../src/fixtures/testFixtures';

test.describe.configure({ mode: 'parallel' });

test.describe('Parallel Database Stress Testing', () => {
    for (let index = 1; index <= 20; index++) {
        test(`isolated database execution ${index}`, async ({ database, executionContext }) => {
            database.execute(`
                CREATE TABLE stress_records (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    execution_id TEXT NOT NULL,
                    record_number INTEGER NOT NULL
                )
            `);

            for (let record = 1; record <= 10; record++) {
                database.execute(
                    `INSERT INTO stress_records
                     (execution_id, record_number)
                     VALUES (?, ?)`,
                    [executionContext.executionId, record],
                );
            }

            const rows = database.queryAll('SELECT * FROM stress_records');

            expect(rows).toHaveLength(10);

            for (const row of rows) {
                expect(row.execution_id).toBe(executionContext.executionId);
            }

            const count = database.queryOne('SELECT COUNT(*) AS total FROM stress_records');

            expect(count?.total).toBe(10);
        });
    }
});
