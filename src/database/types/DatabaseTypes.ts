export type DatabaseValue = string | number | bigint | Buffer | null;

export type DatabaseRow = Record<string, unknown>;

export interface DatabaseExecutionResult {
    changes: number;
    lastInsertRowid: number | bigint;
}

export interface DatabaseOptions {
    timeout?: number;
    foreignKeys?: boolean;
}
