import fs from 'node:fs';
import path from 'node:path';

export class FrameworkHealthCheck {
    constructor(private readonly rootDirectory: string) {}

    validateRequiredFiles(): string[] {
        const requiredFiles = [
            'package.json',
            'package-lock.json',
            'tsconfig.json',
            'playwright.config.ts',
            'src/config/ConfigManager.ts',
            'src/fixtures/testFixtures.ts',
            'src/database/index.ts',
            'src/execution/index.ts',
            'src/utils/index.ts',
        ];

        return requiredFiles.filter((file) => !fs.existsSync(path.join(this.rootDirectory, file)));
    }

    validateRequiredDirectories(): string[] {
        const requiredDirectories = [
            'src/pages',
            'src/api',
            'src/config',
            'src/fixtures',
            'src/database',
            'src/execution',
            'src/utils',
            'src/reporting',
            'tests',
            'test-data',
            'docs',
        ];

        return requiredDirectories.filter((directory) => {
            const fullPath = path.join(this.rootDirectory, directory);

            return !fs.existsSync(fullPath) || !fs.statSync(fullPath).isDirectory();
        });
    }
}
