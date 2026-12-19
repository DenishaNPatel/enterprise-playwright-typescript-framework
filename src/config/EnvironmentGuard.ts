import { configManager } from './ConfigManager';

export class EnvironmentGuard {

    static isProduction(): boolean {
        return configManager.get('environment') === 'production';
    }

    static validateExecution(): void {

        if (
            this.isProduction() &&
            !configManager.get('allowProductionTests')
        ) {
            throw new Error(
                'Production test execution is blocked. ' +
                'Explicit authorization is required.'
            );
        }
    }

    static validateWriteOperation(): void {

        if (this.isProduction()) {
            throw new Error(
                'Write operations are prohibited in production.'
            );
        }
    }
}