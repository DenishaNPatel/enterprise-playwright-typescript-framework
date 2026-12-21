import { SQLiteClient } from '../clients/SQLiteClient';

export class TransactionManager {
    constructor(private readonly client: SQLiteClient) {}

    execute<T>(callback: () => T): T {
        return this.client.transaction(callback);
    }
}
