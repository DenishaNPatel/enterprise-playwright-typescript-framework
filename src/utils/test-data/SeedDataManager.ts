import type { SQLiteClient } from '../../database/clients/SQLiteClient';
import type { DatabaseValue } from '../../database/types/DatabaseTypes';

export type SeedRecord = Record<string, DatabaseValue>;

export class SeedDataManager {
    constructor(
        private readonly database: SQLiteClient,
        private readonly environment: 'qa' | 'staging' | 'production',
    ) {}

    insert(tableName: string, records: readonly SeedRecord[]): number[] {
        this.assertMutationAllowed();

        this.validateIdentifier(tableName);

        if (records.length === 0) {
            return [];
        }

        const columns = Object.keys(records[0]);

        if (columns.length === 0) {
            throw new Error('Seed records must contain at least one column.');
        }

        columns.forEach((column) => this.validateIdentifier(column));

        for (const record of records) {
            if (
                Object.keys(record).length !== columns.length ||
                columns.some((column) => !Object.hasOwn(record, column))
            ) {
                throw new Error('All seed records must have identical columns.');
            }
        }

        const columnList = columns.map((column) => `"${column}"`).join(', ');
        const placeholders = columns.map(() => '?').join(', ');

        const sql = `INSERT INTO "${tableName}" (${columnList}) VALUES (${placeholders})`;

        return this.database.transaction(() =>
            records.map((record) => {
                const result = this.database.execute(
                    sql,
                    columns.map((column) => record[column]),
                );

                return Number(result.lastInsertRowid);
            }),
        );
    }

    private assertMutationAllowed(): void {
        if (this.environment === 'production') {
            throw new Error('Seed data insertion is prohibited in production.');
        }
    }

    private validateIdentifier(identifier: string): void {
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier)) {
            throw new Error(`Invalid SQL identifier: ${identifier}`);
        }
    }
}
