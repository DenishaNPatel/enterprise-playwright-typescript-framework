import { SQLiteClient } from '../clients/SQLiteClient';

import type { DatabaseExecutionResult, DatabaseRow, DatabaseValue } from '../types/DatabaseTypes';

export class QueryExecutor {
    constructor(private readonly client: SQLiteClient) {}

    execute(sql: string, parameters: DatabaseValue[] = []): DatabaseExecutionResult {
        return this.client.execute(sql, parameters);
    }

    fetchOne<T extends DatabaseRow>(sql: string, parameters: DatabaseValue[] = []): T | undefined {
        return this.client.queryOne<T>(sql, parameters);
    }

    fetchAll<T extends DatabaseRow>(sql: string, parameters: DatabaseValue[] = []): T[] {
        return this.client.queryAll<T>(sql, parameters);
    }

    tableExists(tableName: string): boolean {
        return this.client.tableExists(tableName);
    }
}
