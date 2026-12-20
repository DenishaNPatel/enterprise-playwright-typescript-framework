
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

export class TestDataManager {

    private readonly dataDirectory: string;

    constructor(dataDirectory = 'test-data') {
        this.dataDirectory = path.resolve(process.cwd(), dataDirectory);
    }

    /**
     * Load and parse a JSON test-data file.
     * The filename must be relative to the configured data directory.
     */
    load<T>(
        fileName: string,
        schema: z.ZodType<T>
    ): T {

        if (
            path.isAbsolute(fileName) ||
            fileName.split(/[\\/]/).includes('..')
        ) {
            throw new Error('Invalid test-data file path.');
        }

        if (path.extname(fileName).toLowerCase() !== '.json') {
            throw new Error('Only JSON test-data files are supported.');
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

        let rawData: unknown;

        try {
            rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        } catch (error) {
            throw new Error(
                `Unable to parse test-data file "${fileName}": ${
                    error instanceof Error ? error.message : String(error)
                }`, {
                cause: error
                }
            );
        }

        const result = schema.safeParse(rawData);

        if (!result.success) {
            throw new Error(
                `Invalid test data in "${fileName}": ${result.error.message}`
            );
        }

        return result.data;
    }
}
