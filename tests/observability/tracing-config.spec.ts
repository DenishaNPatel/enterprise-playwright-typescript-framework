import { test, expect } from '@playwright/test';

import { TracingConfigManager } from '../../src/observability/tracing/TracingConfig';

test.describe('Tracing Configuration', () => {
    const originalEnabled = process.env.TRACING_ENABLED;
    const originalExportMode = process.env.TRACING_EXPORT_MODE;
    const originalServiceName = process.env.OTEL_SERVICE_NAME;

    test.afterEach(() => {
        if (originalEnabled === undefined) {
            delete process.env.TRACING_ENABLED;
        } else {
            process.env.TRACING_ENABLED = originalEnabled;
        }

        if (originalExportMode === undefined) {
            delete process.env.TRACING_EXPORT_MODE;
        } else {
            process.env.TRACING_EXPORT_MODE = originalExportMode;
        }

        if (originalServiceName === undefined) {
            delete process.env.OTEL_SERVICE_NAME;
        } else {
            process.env.OTEL_SERVICE_NAME = originalServiceName;
        }
    });

    test('should use default configuration', () => {
        delete process.env.TRACING_ENABLED;
        delete process.env.TRACING_EXPORT_MODE;
        delete process.env.OTEL_SERVICE_NAME;

        const config = TracingConfigManager.getConfig();

        expect(config.enabled).toBe(true);
        expect(config.exportMode).toBe('console');
        expect(config.serviceName).toBe('enterprise-playwright-framework');
    });

    test('should support disabled tracing', () => {
        process.env.TRACING_ENABLED = 'false';

        const config = TracingConfigManager.getConfig();

        expect(config.enabled).toBe(false);
    });

    test('should support none export mode', () => {
        process.env.TRACING_ENABLED = 'true';
        process.env.TRACING_EXPORT_MODE = 'none';

        const config = TracingConfigManager.getConfig();

        expect(config.enabled).toBe(true);
        expect(config.exportMode).toBe('none');
    });

    test('should support a custom service name', () => {
        process.env.OTEL_SERVICE_NAME = 'sdet-test-service';

        const config = TracingConfigManager.getConfig();

        expect(config.serviceName).toBe('sdet-test-service');
    });

    test('should reject an invalid enabled value', () => {
        process.env.TRACING_ENABLED = 'invalid';

        expect(() => TracingConfigManager.getConfig()).toThrow(
            'TRACING_ENABLED must be true or false.',
        );
    });

    test('should reject an invalid export mode', () => {
        process.env.TRACING_ENABLED = 'true';
        process.env.TRACING_EXPORT_MODE = 'invalid';

        expect(() => TracingConfigManager.getConfig()).toThrow(
            'TRACING_EXPORT_MODE must be console or none.',
        );
    });
});
