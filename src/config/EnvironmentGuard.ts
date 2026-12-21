import { configManager } from './ConfigManager';

type Environment = 'qa' | 'staging' | 'production';

export class EnvironmentGuard {
    static isProduction(environment: Environment = configManager.get('environment')): boolean {
        return environment === 'production';
    }

    static validateWriteOperation(
        environment: Environment = configManager.get('environment'),
    ): void {
        if (this.isProduction(environment)) {
            throw new Error('Write operations are prohibited in production.');
        }
    }
}
