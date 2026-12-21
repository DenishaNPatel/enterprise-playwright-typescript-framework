import fs from 'node:fs';
import path from 'node:path';

import Database from 'better-sqlite3';

import type { DatabaseExecutionResult, DatabaseRow, DatabaseValue } from '../types/DatabaseTypes';

import type { DatabaseConfig } from '../config/DatabaseConfig';

export class SQLiteClient {
    private readonly database: Database.Database;

    private closed = false;

    constructor(databasePath: string, config: Pick<DatabaseConfig, 'timeout' | 'foreignKeys'>) {
        const directory = path.dirname(databasePath);

        fs.mkdirSync(directory, { recursive: true });

        this.database = new Database(databasePath, {
            timeout: config.timeout,
        });

        this.database.pragma(`foreign_keys = ${config.foreignKeys ? 'ON' : 'OFF'}`);
        this.database.pragma('journal_mode = WAL');
        this.database.pragma('busy_timeout = 5000');
    }

    execute(sql: string, parameters: DatabaseValue[] = []): DatabaseExecutionResult {
        this.ensureOpen();

        const result = this.database.prepare(sql).run(...parameters);

        return {
            changes: result.changes,
            lastInsertRowid: result.lastInsertRowid,
        };
    }

    queryOne<T extends DatabaseRow>(sql: string, parameters: DatabaseValue[] = []): T | undefined {
        this.ensureOpen();

        return this.database.prepare(sql).get(...parameters) as T | undefined;
    }

    queryAll<T extends DatabaseRow>(sql: string, parameters: DatabaseValue[] = []): T[] {
        this.ensureOpen();

        return this.database.prepare(sql).all(...parameters) as T[];
    }

    tableExists(tableName: string): boolean {
        this.ensureOpen();

        const result = this.queryOne<{ name: string }>(
            `SELECT name FROM sqlite_master
             WHERE type = 'table' AND name = ?`,
            [tableName],
        );

        return result !== undefined;
    }

    transaction<T>(callback: () => T): T {
        this.ensureOpen();

        return this.database.transaction(callback)();
    }

    getDatabasePath(): string {
        return this.database.name;
    }

    close(): void {
        if (!this.closed) {
            this.database.close();
            this.closed = true;
        }
    }

    private ensureOpen(): void {
        if (this.closed || !this.database.open) {
            throw new Error('Database connection is closed.');
        }
    }
}
