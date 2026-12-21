import { test, expect } from '../../src/fixtures/testFixtures';

import type { DatabaseUserForm } from '../../src/pages/DatabaseUsersPage';

test.describe('UI-to-Database Integration', () => {
    test('should create a user through UI and persist it in SQLite', async ({
        databaseUsersPage,
        queryExecutor,
        databaseValidator,
    }) => {
        const user: DatabaseUserForm = {
            name: 'Alice Johnson',
            email: 'alice.johnson@example.com',
            role: 'admin',
        };

        await databaseUsersPage.open();
        await databaseUsersPage.createUser(user);

        await expect(databaseUsersPage.statusMessage).toHaveText('User created successfully.');

        await expect(databaseUsersPage.getUserRowByEmail(user.email)).toHaveCount(1);

        databaseValidator.assertRowExists('SELECT id FROM api_users WHERE email = ?', [user.email]);

        const databaseUser = queryExecutor.fetchOne<{
            name: string;
            email: string;
            role: string;
        }>('SELECT name, email, role FROM api_users WHERE email = ?', [user.email]);

        expect(databaseUser).toEqual(user);
    });

    test('should update a user through UI and persist changes in SQLite', async ({
        databaseUsersPage,
        queryExecutor,
    }) => {
        const originalUser: DatabaseUserForm = {
            name: 'Original User',
            email: 'original.user@example.com',
            role: 'user',
        };

        queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            [originalUser.name, originalUser.email, originalUser.role],
        );

        await databaseUsersPage.open();

        const userId = await databaseUsersPage.getUserIdByEmail(originalUser.email);

        const updatedUser: DatabaseUserForm = {
            name: 'Updated User',
            email: 'updated.user@example.com',
            role: 'admin',
        };

        await databaseUsersPage.updateUser(userId, updatedUser);

        await expect(databaseUsersPage.statusMessage).toHaveText('User updated successfully.');

        await expect(databaseUsersPage.getUserRowByEmail(updatedUser.email)).toHaveCount(1);

        const databaseUser = queryExecutor.fetchOne<{
            name: string;
            email: string;
            role: string;
        }>('SELECT name, email, role FROM api_users WHERE id = ?', [userId]);

        expect(databaseUser).toEqual(updatedUser);
    });

    test('should delete a user through UI and remove it from SQLite', async ({
        databaseUsersPage,
        queryExecutor,
        databaseValidator,
    }) => {
        const user: DatabaseUserForm = {
            name: 'Delete User',
            email: 'delete.user@example.com',
            role: 'tester',
        };

        const result = queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            [user.name, user.email, user.role],
        );

        const userId = Number(result.lastInsertRowid);

        await databaseUsersPage.open();

        await expect(databaseUsersPage.getUserRowByEmail(user.email)).toHaveCount(1);

        await databaseUsersPage.deleteUser(userId);

        await expect(databaseUsersPage.statusMessage).toHaveText('User deleted successfully.');

        await expect(databaseUsersPage.getUserRowByEmail(user.email)).toHaveCount(0);

        databaseValidator.assertRowNotExists('SELECT id FROM api_users WHERE id = ?', [userId]);
    });

    test('should reject invalid form data without inserting a database record', async ({
        databaseUsersPage,
        queryExecutor,
    }) => {
        await databaseUsersPage.open();

        await databaseUsersPage.createUser({
            name: '',
            email: 'invalid.user@example.com',
            role: 'user',
        });

        await expect(databaseUsersPage.statusMessage).toHaveText('Invalid user payload.');

        const databaseResult = queryExecutor.fetchOne<{ count: number }>(
            'SELECT COUNT(*) AS count FROM api_users',
        );

        expect(databaseResult?.count).toBe(0);
    });

    test('should retain persisted users after refreshing the UI', async ({
        databaseUsersPage,
        queryExecutor,
    }) => {
        const user: DatabaseUserForm = {
            name: 'Persistent User',
            email: 'persistent.user@example.com',
            role: 'tester',
        };

        await databaseUsersPage.open();
        await databaseUsersPage.createUser(user);

        await expect(databaseUsersPage.statusMessage).toHaveText('User created successfully.');

        const databaseUser = queryExecutor.fetchOne<{
            email: string;
        }>('SELECT email FROM api_users WHERE email = ?', [user.email]);

        expect(databaseUser?.email).toBe(user.email);

        await databaseUsersPage.open();

        await expect(databaseUsersPage.getUserRowByEmail(user.email)).toHaveCount(1);
    });
});
