import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

export class TestDataManager {
    private readonly dataDirectory: string;

    constructor(dataDirectory = 'test-data') {
        this.dataDirectory = path.resolve(process.cwd(), dataDirectory);
    }

    load<T>(fileName: string, schema: z.ZodType<T>): T {
        const filePath = this.resolveFilePath(fileName);
        const extension = path.extname(fileName).toLowerCase();

        let rawData: unknown;

        try {
            const content = fs.readFileSync(filePath, 'utf-8');

            if (extension === '.json') {
                rawData = JSON.parse(content);
            } else if (extension === '.csv') {
                rawData = this.parseCsv(content);
            } else {
                throw new Error('Only JSON and CSV test-data files are supported.');
            }
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === 'Only JSON and CSV test-data files are supported.'
            ) {
                throw error;
            }

            throw new Error(
                `Unable to load test-data file "${fileName}": ${
                    error instanceof Error ? error.message : String(error)
                }`,
                { cause: error },
            );
        }

        const result = schema.safeParse(rawData);

        if (!result.success) {
            throw new Error(`Invalid test data in "${fileName}": ${result.error.message}`);
        }

        return result.data;
    }

    private resolveFilePath(fileName: string): string {
        if (path.isAbsolute(fileName) || fileName.split(/[\\/]/).includes('..')) {
            throw new Error('Invalid test-data file path.');
        }

        const extension = path.extname(fileName).toLowerCase();

        if (!['.json', '.csv'].includes(extension)) {
            throw new Error('Only JSON and CSV test-data files are supported.');
        }

        const filePath = path.resolve(this.dataDirectory, fileName);

        if (
            filePath !== this.dataDirectory &&
            !filePath.startsWith(`${this.dataDirectory}${path.sep}`)
        ) {
            throw new Error('Test-data file must be inside the data directory.');
        }

        if (!fs.existsSync(filePath)) {
            throw new Error(`Test-data file not found: ${fileName}`);
        }

        return filePath;
    }

    private parseCsv(content: string): Record<string, string>[] {
        const rows: string[][] = [];
        let row: string[] = [];
        let field = '';
        let insideQuotes = false;

        for (let index = 0; index < content.length; index += 1) {
            const character = content[index];

            if (character === '"') {
                if (insideQuotes && content[index + 1] === '"') {
                    field += '"';
                    index += 1;
                } else {
                    insideQuotes = !insideQuotes;
                }
                continue;
            }

            if (character === ',' && !insideQuotes) {
                row.push(field);
                field = '';
                continue;
            }

            if ((character === '\n' || character === '\r') && !insideQuotes) {
                if (character === '\r' && content[index + 1] === '\n') {
                    index += 1;
                }

                row.push(field);
                field = '';

                if (row.some((value) => value.trim().length > 0)) {
                    rows.push(row);
                }

                row = [];
                continue;
            }

            field += character;
        }

        if (insideQuotes) {
            throw new Error('CSV contains an unterminated quoted field.');
        }

        if (field.length > 0 || row.length > 0) {
            row.push(field);
            rows.push(row);
        }

        if (rows.length < 2) {
            throw new Error('CSV must contain a header and at least one data row.');
        }

        const headers = rows[0].map((header) => header.trim());

        if (headers.some((header) => header.length === 0)) {
            throw new Error('CSV contains an empty column header.');
        }

        if (new Set(headers).size !== headers.length) {
            throw new Error('CSV contains duplicate column headers.');
        }

        return rows.slice(1).map((values, rowIndex) => {
            if (values.length !== headers.length) {
                throw new Error(
                    `CSV row ${rowIndex + 2} has ${values.length} columns; expected ${headers.length}.`,
                );
            }

            return Object.fromEntries(
                headers.map((header, columnIndex) => [header, values[columnIndex].trim()]),
            );
        });
    }
}
