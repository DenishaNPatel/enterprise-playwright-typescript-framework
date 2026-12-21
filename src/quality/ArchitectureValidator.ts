import fs from 'node:fs';
import path from 'node:path';

export class ArchitectureValidator {
    constructor(private readonly rootDirectory: string) {}

    validateModuleExports(): string[] {
        const modules = ['src/database/index.ts', 'src/execution/index.ts', 'src/utils/index.ts'];

        return modules.filter((modulePath) => {
            const fullPath = path.join(this.rootDirectory, modulePath);

            if (!fs.existsSync(fullPath)) {
                return true;
            }

            const content = fs.readFileSync(fullPath, 'utf8');

            return !content.includes('export');
        });
    }

    validateTestStructure(): string[] {
        const requiredTestDirectories = [
            'tests/database',
            'tests/data-driven',
            'tests/data-management',
            'tests/execution',
            'tests/reporting',
        ];

        return requiredTestDirectories.filter((directory) => {
            const fullPath = path.join(this.rootDirectory, directory);

            return !fs.existsSync(fullPath) || !fs.statSync(fullPath).isDirectory();
        });
    }
}
