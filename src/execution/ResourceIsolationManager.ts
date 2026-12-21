import fs from 'node:fs';
import path from 'node:path';

import type { ExecutionContext } from './ExecutionContext';

export class ResourceIsolationManager {
    private readonly resourceDirectory: string;

    constructor(rootDirectory: string, context: ExecutionContext) {
        this.resourceDirectory = path.resolve(rootDirectory, context.executionId);
    }

    createDirectory(): string {
        fs.mkdirSync(this.resourceDirectory, {
            recursive: true,
        });

        return this.resourceDirectory;
    }

    getDirectory(): string {
        return this.resourceDirectory;
    }

    getResourcePath(fileName: string): string {
        if (
            !fileName ||
            fileName === '.' ||
            fileName === '..' ||
            path.basename(fileName) !== fileName ||
            fileName.includes('/') ||
            fileName.includes('\\')
        ) {
            throw new Error('Invalid resource file name.');
        }

        return path.join(this.resourceDirectory, fileName);
    }

    cleanup(): void {
        fs.rmSync(this.resourceDirectory, {
            recursive: true,
            force: true,
        });
    }
}
