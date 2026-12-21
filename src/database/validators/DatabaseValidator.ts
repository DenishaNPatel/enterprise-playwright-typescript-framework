import { SQLiteClient } from '../clients/SQLiteClient';

import type { DatabaseRow, DatabaseValue } from '../types/DatabaseTypes';

export class DatabaseValidator {
    constructor(private readonly client: SQLiteClient) {}

    assertRowExists(sql: string, parameters: DatabaseValue[] = []): void {
        const row = this.client.queryOne(sql, parameters);

        if (!row) {
            throw new Error('Database validation failed: expected row was not found.');
        }
    }

    assertRowNotExists(sql: string, parameters: DatabaseValue[] = []): void {
        const row = this.client.queryOne(sql, parameters);

        if (row) {
            throw new Error('Database validation failed: unexpected row was found.');
        }
    }

    assertRowCount(sql: string, expectedCount: number, parameters: DatabaseValue[] = []): void {
        const result = this.client.queryOne<{ count: number }>(sql, parameters);

        const actualCount = result?.count;

        if (actualCount !== expectedCount) {
            throw new Error(
                `Database validation failed: expected ${expectedCount} rows, received ${actualCount}.`,
            );
        }
    }

    assertValue<T extends DatabaseRow, K extends keyof T>(
        sql: string,
        column: K,
        expectedValue: T[K],
        parameters: DatabaseValue[] = [],
    ): void {
        const row = this.client.queryOne<T>(sql, parameters);

        if (!row) {
            throw new Error('Database validation failed: query returned no rows.');
        }

        if (row[column] !== expectedValue) {
            throw new Error(
                `Database validation failed: expected "${String(expectedValue)}" but received "${String(row[column])}".`,
            );
        }
    }
}
