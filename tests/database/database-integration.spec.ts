import { test, expect } from '../../src/fixtures/testFixtures';

test.describe('SQLite Database Integration', () => {
    test('should establish a database connection', async ({ database }) => {
        expect(database.getDatabasePath()).toContain('.sqlite');
        expect(database.tableExists('sqlite_master')).toBe(false);

        database.execute('CREATE TABLE connection_check (id INTEGER PRIMARY KEY)');

        expect(database.tableExists('connection_check')).toBe(true);
    });

    test('should execute parameterized insert and select queries', async ({
        database,
        queryExecutor,
    }) => {
        database.execute(`
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE
            )
        `);

        const insertResult = queryExecutor.execute(
            'INSERT INTO users (name, email) VALUES (?, ?)',
            ['Automation Engineer', 'engineer@example.com'],
        );

        expect(insertResult.changes).toBe(1);

        const user = queryExecutor.fetchOne<{
            id: number;
            name: string;
            email: string;
        }>('SELECT * FROM users WHERE email = ?', ['engineer@example.com']);

        expect(user).toBeDefined();
        expect(user?.name).toBe('Automation Engineer');
        expect(user?.email).toBe('engineer@example.com');
    });

    test('should retrieve multiple database records', async ({ database, queryExecutor }) => {
        database.execute(`
            CREATE TABLE products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL
            )
        `);

        queryExecutor.execute('INSERT INTO products (name) VALUES (?)', ['Laptop']);
        queryExecutor.execute('INSERT INTO products (name) VALUES (?)', ['Keyboard']);
        queryExecutor.execute('INSERT INTO products (name) VALUES (?)', ['Mouse']);

        const products = queryExecutor.fetchAll<{ id: number; name: string }>(
            'SELECT * FROM products ORDER BY id',
        );

        expect(products).toHaveLength(3);
        expect(products.map((product) => product.name)).toEqual(['Laptop', 'Keyboard', 'Mouse']);
    });

    test('should update an existing database record', async ({ database, queryExecutor }) => {
        database.execute(`
            CREATE TABLE accounts (
                id INTEGER PRIMARY KEY,
                status TEXT NOT NULL
            )
        `);

        queryExecutor.execute('INSERT INTO accounts (id, status) VALUES (?, ?)', [1, 'PENDING']);

        const result = queryExecutor.execute('UPDATE accounts SET status = ? WHERE id = ?', [
            'ACTIVE',
            1,
        ]);

        expect(result.changes).toBe(1);

        const account = queryExecutor.fetchOne<{ status: string }>(
            'SELECT status FROM accounts WHERE id = ?',
            [1],
        );

        expect(account?.status).toBe('ACTIVE');
    });

    test('should delete an existing database record', async ({ database, queryExecutor }) => {
        database.execute(`
            CREATE TABLE orders (
                id INTEGER PRIMARY KEY,
                status TEXT NOT NULL
            )
        `);

        queryExecutor.execute('INSERT INTO orders (id, status) VALUES (?, ?)', [101, 'CREATED']);

        const result = queryExecutor.execute('DELETE FROM orders WHERE id = ?', [101]);

        expect(result.changes).toBe(1);

        const order = queryExecutor.fetchOne('SELECT * FROM orders WHERE id = ?', [101]);

        expect(order).toBeUndefined();
    });

    test('should validate database records', async ({ database, databaseValidator }) => {
        database.execute(`
            CREATE TABLE employees (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                department TEXT NOT NULL
            )
        `);

        database.execute('INSERT INTO employees (id, name, department) VALUES (?, ?, ?)', [
            1,
            'QA Engineer',
            'Quality Engineering',
        ]);

        databaseValidator.assertRowExists('SELECT * FROM employees WHERE id = ?', [1]);

        databaseValidator.assertRowNotExists('SELECT * FROM employees WHERE id = ?', [999]);

        databaseValidator.assertRowCount('SELECT COUNT(*) AS count FROM employees', 1);

        databaseValidator.assertValue<{ department: string }, 'department'>(
            'SELECT department FROM employees WHERE id = ?',
            'department',
            'Quality Engineering',
            [1],
        );

        expect(database.tableExists('employees')).toBe(true);
    });

    test('should rollback database changes when a transaction fails', async ({
        database,
        transactionManager,
    }) => {
        database.execute(`
            CREATE TABLE transactions (
                id INTEGER PRIMARY KEY,
                description TEXT NOT NULL
            )
        `);

        expect(() => {
            transactionManager.execute(() => {
                database.execute('INSERT INTO transactions (id, description) VALUES (?, ?)', [
                    1,
                    'First record',
                ]);

                throw new Error('Simulated transaction failure');
            });
        }).toThrow('Simulated transaction failure');

        const result = database.queryOne<{ count: number }>(
            'SELECT COUNT(*) AS count FROM transactions',
        );

        expect(result?.count).toBe(0);
    });

    test('should reject duplicate unique values', async ({ database }) => {
        database.execute(`
            CREATE TABLE unique_users (
                id INTEGER PRIMARY KEY,
                email TEXT UNIQUE NOT NULL
            )
        `);

        database.execute('INSERT INTO unique_users (id, email) VALUES (?, ?)', [
            1,
            'duplicate@example.com',
        ]);

        expect(() => {
            database.execute('INSERT INTO unique_users (id, email) VALUES (?, ?)', [
                2,
                'duplicate@example.com',
            ]);
        }).toThrow();
    });

    test('should prevent SQL injection through parameterized queries', async ({
        database,
        queryExecutor,
    }) => {
        database.execute(`
            CREATE TABLE secure_users (
                id INTEGER PRIMARY KEY,
                username TEXT NOT NULL
            )
        `);

        queryExecutor.execute('INSERT INTO secure_users (id, username) VALUES (?, ?)', [
            1,
            'admin',
        ]);

        const maliciousInput = "' OR 1=1 --";

        const result = queryExecutor.fetchAll<{ id: number; username: string }>(
            'SELECT * FROM secure_users WHERE username = ?',
            [maliciousInput],
        );

        expect(result).toHaveLength(0);

        const allUsers = queryExecutor.fetchAll('SELECT * FROM secure_users');

        expect(allUsers).toHaveLength(1);
    });
});
