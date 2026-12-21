import { test, expect } from '../../src/fixtures/testFixtures';

import { TestDataManager } from '../../src/utils/TestDataManager';
import { TestDataProvider } from '../../src/utils/TestDataProvider';
import { databaseBoundarySchema } from '../../src/utils/testDataSchemas';

const manager = new TestDataManager();

const dataset = manager.load('database/boundaryScenarios.json', databaseBoundarySchema);

const provider = new TestDataProvider(dataset);

test.describe('Data-driven database boundary validation', () => {
    for (const data of provider.all()) {
        test(data.scenario, async ({ database }) => {
            database.execute(`
                CREATE TABLE boundary_users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL
                        CHECK (length(name) BETWEEN 1 AND 20)
                )
            `);

            if (data.expectedResult === 'success') {
                const result = database.execute('INSERT INTO boundary_users (name) VALUES (?)', [
                    data.name,
                ]);

                expect(result.changes).toBe(1);

                const savedUser = database.queryOne<{ name: string }>(
                    'SELECT name FROM boundary_users WHERE id = ?',
                    [Number(result.lastInsertRowid)],
                );

                expect(savedUser?.name).toBe(data.name);
            } else {
                expect(() => {
                    database.execute('INSERT INTO boundary_users (name) VALUES (?)', [data.name]);
                }).toThrow();
            }
        });
    }
});
