import { test, expect } from '../../src/fixtures/testFixtures';

import { SeedDataManager } from '../../src/utils/test-data/SeedDataManager';
import { TestDataManager } from '../../src/utils/TestDataManager';
import { seedUserSchema } from '../../src/utils/testDataSchemas';

test.describe('SeedDataManager - Database Seeding', () => {
    test('should insert validated seed records and register cleanup', async ({
        database,
        seedDataManager,
        testDataLifecycle,
    }) => {
        database.execute(`
            CREATE TABLE seed_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL
            )
        `);

        const manager = new TestDataManager();

        const records = manager.load('database/seedUsers.json', seedUserSchema);

        const ids = seedDataManager.insert('seed_users', records);

        testDataLifecycle.registerCleanup(() => {
            for (const id of ids) {
                database.execute('DELETE FROM seed_users WHERE id = ?', [id]);
            }
        });

        expect(ids).toHaveLength(2);

        const savedRecords = database.queryAll('SELECT * FROM seed_users ORDER BY id');

        expect(savedRecords).toHaveLength(2);
    });

    test('should reject invalid SQL table names', async ({ database }) => {
        const manager = new SeedDataManager(database, 'qa');

        expect(() => {
            manager.insert('seed_users; DROP TABLE users', [
                { name: 'Invalid', email: 'invalid@example.test', role: 'tester' },
            ]);
        }).toThrow('Invalid SQL identifier');
    });

    test('should reject seed insertion in production', async ({ database }) => {
        const manager = new SeedDataManager(database, 'production');

        expect(() => {
            manager.insert('seed_users', [
                { name: 'Production User', email: 'prod@example.test', role: 'tester' },
            ]);
        }).toThrow('Seed data insertion is prohibited in production.');
    });
});
