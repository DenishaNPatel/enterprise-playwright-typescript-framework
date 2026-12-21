import { DatabaseConfigManager } from '../config/DatabaseConfig';
import { SQLiteClient } from '../clients/SQLiteClient';

export class DatabaseConnection {
    static create(databasePath: string): SQLiteClient {
        const config = DatabaseConfigManager.getConfig();

        if (!config.enabled) {
            throw new Error('Database integration is disabled.');
        }

        return new SQLiteClient(databasePath, {
            timeout: config.timeout,
            foreignKeys: config.foreignKeys,
        });
    }
}
