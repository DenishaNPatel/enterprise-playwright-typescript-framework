import fs from 'node:fs';
import path from 'node:path';

interface PackageManifest {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
}

export class DependencyValidator {
    constructor(private readonly rootDirectory: string) {}

    validateRequiredDependencies(): string[] {
        const packagePath = path.join(this.rootDirectory, 'package.json');

        const manifest = JSON.parse(fs.readFileSync(packagePath, 'utf8')) as PackageManifest;

        const dependencies = {
            ...manifest.dependencies,
            ...manifest.devDependencies,
        };

        const requiredDependencies = [
            '@playwright/test',
            'typescript',
            'eslint',
            'prettier',
            'zod',
            'ajv',
            'better-sqlite3',
        ];

        return requiredDependencies.filter((dependency) => !dependencies[dependency]);
    }

    validateLockFile(): boolean {
        return fs.existsSync(path.join(this.rootDirectory, 'package-lock.json'));
    }
}
