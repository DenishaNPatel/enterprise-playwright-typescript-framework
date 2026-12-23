export interface TracingConfig {
    enabled: boolean;
    serviceName: string;
    exportMode: 'console' | 'none';
}

export class TracingConfigManager {
    static getConfig(): TracingConfig {
        const enabled = process.env.TRACING_ENABLED ?? 'true';
        const exportMode = process.env.TRACING_EXPORT_MODE ?? 'console';

        if (!['true', 'false'].includes(enabled)) {
            throw new Error('TRACING_ENABLED must be true or false.');
        }

        if (exportMode !== 'console' && exportMode !== 'none') {
            throw new Error('TRACING_EXPORT_MODE must be console or none.');
        }

        return {
            enabled: enabled === 'true',
            serviceName: process.env.OTEL_SERVICE_NAME ?? 'enterprise-playwright-framework',
            exportMode,
        };
    }
}
