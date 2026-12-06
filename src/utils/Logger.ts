
import fs from 'node:fs';
import path from 'node:path';
import winston from 'winston';

type LogMetadata = Record<string, unknown>;

const logDirectory = path.resolve(process.cwd(), 'logs');

fs.mkdirSync(logDirectory, { recursive: true });

function redact(value: unknown): unknown {

    const sensitiveKey =
        /password|token|authorization|secret|api.?key|credential/i;

    if (Array.isArray(value)) {
        return value.map(redact);
    }

    if (value !== null && typeof value === 'object') {

        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                sensitiveKey.test(key) ? '[REDACTED]' : redact(item),
            ])
        );
    }

    return value;
}

const loggerInstance = winston.createLogger({

    level: process.env.LOG_LEVEL ?? 'info',

    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss',
        }),
        winston.format.errors({ stack: true }),
        winston.format.json()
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

    static info(message: string, metadata?: LogMetadata): void {
        loggerInstance.info(message, redact(metadata ?? {}));
    }

    static warn(message: string, metadata?: LogMetadata): void {
        loggerInstance.warn(message, redact(metadata ?? {}));
    }

    static error(
        message: string,
        error?: unknown,
        metadata?: LogMetadata
    ): void {

        const errorDetails =
            error instanceof Error
                ? {
                    errorMessage: error.message,
                    stack: error.stack,
                }
                : { error };

        loggerInstance.error(message, {
         ...redact(metadata ?? {}) as LogMetadata,
        ...redact(errorDetails) as LogMetadata,
     });
    }

    static debug(message: string, metadata?: LogMetadata): void {
        loggerInstance.debug(message, redact(metadata ?? {}));
    }
}
