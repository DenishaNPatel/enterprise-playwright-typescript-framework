import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('API-to-Database Integration', () => {
    test('POST should persist a new user in SQLite', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        const payload = {
            name: 'John Carter',
            email: 'john.carter@example.com',
            role: 'admin',
        };

        const response = await request.post(`${localApiServer.baseUrl}/api/users`, {
            data: payload,
        });

        expect(response.status()).toBe(201);

        const apiUser = (await response.json()) as {
            id: number;
            name: string;
            email: string;
            role: string;
        };

        const databaseUser = queryExecutor.fetchOne<{
            id: number;
            name: string;
            email: string;
            role: string;
        }>('SELECT id, name, email, role FROM api_users WHERE id = ?', [apiUser.id]);

        expect(databaseUser).toEqual({
            id: apiUser.id,
            ...payload,
        });
    });

    test('GET should return data persisted in SQLite', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            ['Jane Smith', 'jane@example.com', 'tester'],
        );

        const response = await request.get(`${localApiServer.baseUrl}/api/users`);

        expect(response.status()).toBe(200);

        const users = (await response.json()) as Array<{
            name: string;
            email: string;
            role: string;
        }>;

        expect(users).toHaveLength(1);
        expect(users[0]).toMatchObject({
            name: 'Jane Smith',
            email: 'jane@example.com',
            role: 'tester',
        });
    });

    test('PUT should update the API record and SQLite record', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        const insertResult = queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            ['Original Name', 'original@example.com', 'user'],
        );

        const id = Number(insertResult.lastInsertRowid);

        const response = await request.put(`${localApiServer.baseUrl}/api/users/${id}`, {
            data: {
                name: 'Updated Name',
                email: 'updated@example.com',
                role: 'admin',
            },
        });

        expect(response.status()).toBe(200);

        const databaseUser = queryExecutor.fetchOne<{
            name: string;
            email: string;
            role: string;
        }>('SELECT name, email, role FROM api_users WHERE id = ?', [id]);

        expect(databaseUser).toEqual({
            name: 'Updated Name',
            email: 'updated@example.com',
            role: 'admin',
        });
    });

    test('DELETE should remove the record from SQLite', async ({
        request,
        localApiServer,
        queryExecutor,
        databaseValidator,
    }) => {
        const insertResult = queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            ['Delete User', 'delete@example.com', 'user'],
        );

        const id = Number(insertResult.lastInsertRowid);

        const response = await request.delete(`${localApiServer.baseUrl}/api/users/${id}`);

        expect(response.status()).toBe(204);

        databaseValidator.assertRowNotExists('SELECT id FROM api_users WHERE id = ?', [id]);
    });

    test('duplicate email should return 409 without inserting a duplicate', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        const payload = {
            name: 'Duplicate User',
            email: 'duplicate@example.com',
            role: 'user',
        };

        const firstResponse = await request.post(`${localApiServer.baseUrl}/api/users`, {
            data: payload,
        });

        const secondResponse = await request.post(`${localApiServer.baseUrl}/api/users`, {
            data: payload,
        });

        expect(firstResponse.status()).toBe(201);
        expect(secondResponse.status()).toBe(409);

        const count = queryExecutor.fetchOne<{ count: number }>(
            'SELECT COUNT(*) AS count FROM api_users WHERE email = ?',
            [payload.email],
        );

        expect(count?.count).toBe(1);
    });

    test('invalid payload should return 400 without database insertion', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        const response = await request.post(`${localApiServer.baseUrl}/api/users`, {
            data: {
                name: '',
                email: 'invalid@example.com',
                role: 'user',
            },
        });

        expect(response.status()).toBe(400);

        const result = queryExecutor.fetchOne<{ count: number }>(
            'SELECT COUNT(*) AS count FROM api_users',
        );

        expect(result?.count).toBe(0);
    });

    test('GET should return 404 for a non-existing user', async ({ request, localApiServer }) => {
        const response = await request.get(`${localApiServer.baseUrl}/api/users/99999`);

        expect(response.status()).toBe(404);
    });

    test('SQL injection input should be treated as a parameter', async ({
        request,
        localApiServer,
        queryExecutor,
    }) => {
        queryExecutor.execute(
            `INSERT INTO api_users (name, email, role)
             VALUES (?, ?, ?)`,
            ['Safe User', 'safe@example.com', 'user'],
        );

        const response = await request.get(`${localApiServer.baseUrl}/api/users`);

        expect(response.status()).toBe(200);

        const users = (await response.json()) as Array<{
            name: string;
            email: string;
        }>;

        expect(users).toHaveLength(1);

        const maliciousValue = "' OR 1=1 --";

        const result = queryExecutor.fetchAll('SELECT * FROM api_users WHERE email = ?', [
            maliciousValue,
        ]);

        expect(result).toHaveLength(0);
    });
});
