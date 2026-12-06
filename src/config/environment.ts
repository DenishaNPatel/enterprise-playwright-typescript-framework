
import 'dotenv/config';

export interface EnvironmentConfig {
    baseUrl: string;
    username: string;
    password: string;
    environment: string;
}

function getRequiredEnv(key: string): string {
    const value = process.env[key];

    if (!value || value.trim() === '') {
        throw new Error(
            `Missing required environment variable: ${key}`
        );
    }

    return value;
}

export const environmentConfig: EnvironmentConfig = {
    baseUrl: getRequiredEnv('BASE_URL'),
    username: getRequiredEnv('TEST_USERNAME'),
    password: getRequiredEnv('TEST_PASSWORD'),
    environment: process.env.ENV ?? 'qa'
};
