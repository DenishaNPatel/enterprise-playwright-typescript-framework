import fs from 'node:fs';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';

import winston from 'winston';

import type { ExecutionContext } from '../execution/ExecutionContext';

import { TraceContext } from '../observability/tracing';

export type LogMetadata = Record<string, unknown>;

const logDirectory = path.resolve(process.cwd(), 'logs');

fs.mkdirSync(logDirectory, { recursive: true });

const executionContextStorage = new AsyncLocalStorage<ExecutionContext>();

// Each Playwright worker runs one test at a time.
let activeExecutionContext: ExecutionContext | undefined;

const sensitiveKey = /password|token|authorization|secret|api.?key|credential|cookie|session.?id/i;

function redactString(value: string): string {
    return value
        .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[REDACTED]')
        .replace(
            /\b(password|token|authorization|secret|api.?key|credential)\b(\s*[:=]\s*)(["']?)[^\s,;'"&}]+/gi,
            '$1$2[REDACTED]',
        );
}

/**
 * Recursively remove sensitive information from log values.
 */
export function redactSensitiveData(value: unknown): unknown {
    if (typeof value === 'string') {
        return redactString(value);
    }

    if (Array.isArray(value)) {
        return value.map(redactSensitiveData);
    }

    if (value !== null && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                sensitiveKey.test(key) ? '[REDACTED]' : redactSensitiveData(item),
            ]),
        );
    }

    return value;
}

const loggerInstance = winston.createLogger({
    level: process.env.LOG_LEVEL ?? 'info',

    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
    ),

    transports: [
        new winston.transports.Console(),

        new winston.transports.File({
            filename: path.join(logDirectory, 'automation.log'),
            level: 'debug',
        }),
    ],
});

export class Logger {
    /**
     * Register the active test context for this worker.
     */
    static setActiveContext(context: ExecutionContext): void {
        activeExecutionContext = context;
    }

    /**
     * Clear only the context belonging to the completed test.
     */
    static clearActiveContext(context: ExecutionContext): void {
        if (activeExecutionContext === context) {
            activeExecutionContext = undefined;
        }
    }

    /**
     * Execute an operation with an explicitly scoped context.
     */
    static runWithContext<T>(context: ExecutionContext, callback: () => T): T {
        return executionContextStorage.run(context, callback);
    }

    /**
     * Prefer the explicitly scoped context, then the worker context.
     */
    static getContext(): ExecutionContext | undefined {
        return executionContextStorage.getStore() ?? activeExecutionContext;
    }

    /**
     * Build structured metadata for a log entry.
     * Explicit metadata cannot override execution-context fields.
     */
    private static buildMetadata(metadata?: LogMetadata): LogMetadata {
        const context = this.getContext();
        const traceContext = TraceContext.getCurrent();

        return redactSensitiveData({
            ...(metadata ?? {}),
            ...(context ?? {}),
            ...(traceContext ?? {}),
        }) as LogMetadata;
    }

    static info(message: string, metadata?: LogMetadata): void {
        loggerInstance.info(redactString(message), this.buildMetadata(metadata));
    }

    static warn(message: string, metadata?: LogMetadata): void {
        loggerInstance.warn(redactString(message), this.buildMetadata(metadata));
    }

    static error(message: string, error?: unknown, metadata?: LogMetadata): void {
        const errorDetails =
            error instanceof Error
                ? {
                      errorName: error.name,
                      errorMessage: error.message,
                      stack: error.stack,
                  }
                : { error };

        loggerInstance.error(redactString(message), {
            ...this.buildMetadata(metadata),
            ...(redactSensitiveData(errorDetails) as LogMetadata),
        });
    }

    static debug(message: string, metadata?: LogMetadata): void {
        loggerInstance.debug(redactString(message), this.buildMetadata(metadata));
    }
}
