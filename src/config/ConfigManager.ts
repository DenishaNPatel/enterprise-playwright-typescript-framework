
import 'dotenv/config';

import { z } from 'zod';

const rawConfigSchema = z.object({
    ENV: z.enum(['qa', 'staging', 'production']).default('qa'),

    BASE_URL: z.string().url().optional(),
    QA_BASE_URL: z.string().url().optional(),
    STAGING_BASE_URL: z.string().url().optional(),
    PRODUCTION_BASE_URL: z.string().url().optional(),

    API_BASE_URL: z.string().url().optional(),

    TEST_USERNAME: z.string().min(1),
    TEST_PASSWORD: z.string().min(1),

    CI: z.string().optional(),

    LOG_LEVEL: z
        .enum(['error', 'warn', 'info', 'debug'])
        .default('info'),
});

export interface AppConfig {
    environment: 'qa' | 'staging' | 'production';
    baseUrl: string;
    apiBaseUrl: string;
    username: string;
    password: string;
    isCI: boolean;
    logLevel: 'error' | 'warn' | 'info' | 'debug';
}

class ConfigManager {

    private static instance: ConfigManager;

    private readonly config: Readonly<AppConfig>;

    private constructor() {

        const result = rawConfigSchema.safeParse(process.env);

        if (!result.success) {
            throw new Error(
                `Invalid configuration:\n${result.error.message}`
            );
        }

        const raw = result.data;

        const environmentUrls = {
            qa: raw.QA_BASE_URL,
            staging: raw.STAGING_BASE_URL,
            production: raw.PRODUCTION_BASE_URL,
        };

        const baseUrl = environmentUrls[raw.ENV] ?? raw.BASE_URL;

        if (!baseUrl) {
            throw new Error(
                `No BASE_URL configured for environment "${raw.ENV}".`
            );
        }

        this.config = Object.freeze({
            environment: raw.ENV,
            baseUrl,
            apiBaseUrl: raw.API_BASE_URL ?? baseUrl,
            username: raw.TEST_USERNAME,
            password: raw.TEST_PASSWORD,
            isCI: raw.CI === 'true',
            logLevel: raw.LOG_LEVEL,
        });
    }

    static getInstance(): ConfigManager {

        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }

        return ConfigManager.instance;
    }

    getConfig(): Readonly<AppConfig> {
        return this.config;
    }

    get<K extends keyof AppConfig>(key: K): AppConfig[K] {
        return this.config[key];
    }
}

export const configManager = ConfigManager.getInstance();
