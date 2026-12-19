import 'dotenv/config';

import { z } from 'zod';

const rawConfigSchema = z.object({
    ENV: z.enum(['qa', 'staging', 'production']).default('qa'),

    BASE_URL: z.string().url().optional().or(z.literal('')),

    QA_BASE_URL: z.string().url().optional().or(z.literal('')),
    STAGING_BASE_URL: z.string().url().optional().or(z.literal('')),
    PRODUCTION_BASE_URL: z.string().url().optional().or(z.literal('')),

    API_BASE_URL: z.string().url().optional().or(z.literal('')),

    QA_API_BASE_URL: z.string().url().optional().or(z.literal('')),
    STAGING_API_BASE_URL: z.string().url().optional().or(z.literal('')),
    PRODUCTION_API_BASE_URL: z.string().url().optional().or(z.literal('')),
    
    TEST_USERNAME: z.string().min(1),
    TEST_PASSWORD: z.string().min(1),

    ALLOW_PRODUCTION_TESTS: z
        .enum(['true', 'false'])
        .default('false'),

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
    allowProductionTests: boolean;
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
            qa: raw.QA_BASE_URL ?? raw.BASE_URL,
            staging: raw.STAGING_BASE_URL,
            production: raw.PRODUCTION_BASE_URL,
        };

        const baseUrl = environmentUrls[raw.ENV];

        if (!baseUrl) {
            throw new Error(
                `No base URL configured for environment "${raw.ENV}".`
            );
        }

        const allowProductionTests =
            raw.ALLOW_PRODUCTION_TESTS === 'true';

        if (raw.ENV === 'production' && !allowProductionTests) {
            throw new Error(
                'Production execution is disabled. ' +
                'Explicit authorization is required.'
            );
        }

        const environmentApiUrls = {
         qa: raw.QA_API_BASE_URL ?? raw.API_BASE_URL,
          staging: raw.STAGING_API_BASE_URL,
           production: raw.PRODUCTION_API_BASE_URL,
        };

    const apiBaseUrl = environmentApiUrls[raw.ENV];

    if (!apiBaseUrl) {
    throw new Error(
        `No API base URL configured for environment "${raw.ENV}".`
        );
    }

        this.config = Object.freeze({
            environment: raw.ENV,
            baseUrl,
            apiBaseUrl,
            username: raw.TEST_USERNAME,
            password: raw.TEST_PASSWORD,
            allowProductionTests,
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