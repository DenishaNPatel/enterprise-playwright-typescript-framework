import path from 'node:path';

import type { TestScope } from './SelectionTypes';

export interface ImpactMapping {
    source: string;
    tests: string[];
}

export interface ImpactMappingResult {
    tests: string[];
    reasons: Array<{
        file: string;
        reason: string;
    }>;
    requiresFullSuite: boolean;
    fallbackReason?: string;
}

const normalize = (file: string): string =>
    file
        .replace(/\\/g, '/')
        .replace(/^\.\/+/, '')
        .toLowerCase();

const mappings: ImpactMapping[] = [
    {
        source: 'src/api/',
        tests: ['tests/api', 'tests/integration', 'tests/data-driven'],
    },
    {
        source: 'src/database/',
        tests: [
            'tests/database',
            'tests/data-management',
            'tests/data-driven',
            'tests/integration',
        ],
    },
    {
        source: 'src/pages/LoginPage.ts',
        tests: ['tests/ui/auth', 'tests/integration'],
    },
    {
        source: 'src/pages/ProductsPage.ts',
        tests: ['tests/ui/products', 'tests/integration'],
    },
    {
        source: 'src/pages/CartPage.ts',
        tests: ['tests/ui/checkout', 'tests/integration'],
    },
    {
        source: 'src/pages/BasePage.ts',
        tests: ['tests/ui', 'tests/integration'],
    },
    {
        source: 'src/reporting/',
        tests: ['tests/reporting'],
    },
    {
        source: 'src/observability/',
        tests: ['tests/observability'],
    },
    {
        source: 'src/execution/',
        tests: ['tests/execution'],
    },
    {
        source: 'src/quality/',
        tests: ['tests/quality'],
    },
    {
        source: 'src/selection/',
        tests: ['tests/selection'],
    },
    {
        source: 'src/utils/test-data/',
        tests: ['tests/data-management', 'tests/data-driven'],
    },
    {
        source: 'src/utils/TestData',
        tests: ['tests/data-management', 'tests/data-driven'],
    },
    {
        source: 'src/utils/Logger.ts',
        tests: ['tests/unit', 'tests/execution', 'tests/observability'],
    },
    {
        source: 'src/config/',
        tests: ['tests/unit', 'tests/quality', 'tests/execution', 'tests/selection'],
    },
    {
        source: 'src/fixtures/',
        tests: ['tests'],
    },
];

const fullSuiteFiles = new Set([
    'playwright.config.ts',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'eslint.config.mjs',
]);

const supportedTestScopes: Record<TestScope, string[]> = {
    all: ['tests'],
    api: ['tests/api', 'tests/data-driven'],
    ui: ['tests/ui'],
    integration: ['tests/integration'],
};

function isWithinScope(testPath: string, scopePath: string): boolean {
    return (
        testPath === scopePath ||
        testPath.startsWith(`${scopePath}/`) ||
        scopePath.startsWith(`${testPath}/`)
    );
}

export class TestImpactMapper {
    map(changedFiles: string[], scope: string = 'all'): ImpactMappingResult {
        if (!Object.hasOwn(supportedTestScopes, scope)) {
            return {
                tests: [],
                reasons: [],
                requiresFullSuite: true,
                fallbackReason: `Unsupported test scope: ${scope}`,
            };
        }

        const normalizedScope = scope as TestScope;
        const selected = new Set<string>();
        const reasons: ImpactMappingResult['reasons'] = [];

        for (const changedFile of changedFiles) {
            const file = normalize(changedFile);

            if (fullSuiteFiles.has(file)) {
                return {
                    tests: [],
                    reasons,
                    requiresFullSuite: true,
                    fallbackReason: `Framework-wide configuration changed: ${changedFile}`,
                };
            }

            if (file.startsWith('.github/')) {
                return {
                    tests: [],
                    reasons,
                    requiresFullSuite: true,
                    fallbackReason: `CI workflow or automation configuration changed: ${changedFile}`,
                };
            }

            // Directly changed test files are selected.
            if (file.startsWith('tests/')) {
                selected.add(path.posix.normalize(file));

                reasons.push({
                    file: changedFile,
                    reason: 'Test file changed directly.',
                });

                continue;
            }

            // These changes do not affect test execution.
            if (
                file.startsWith('docs/') ||
                file.startsWith('site/') ||
                file.startsWith('reports/') ||
                file.startsWith('.github/')
            ) {
                reasons.push({
                    file: changedFile,
                    reason: 'Non-test documentation or generated content.',
                });

                continue;
            }

            const mapping = mappings.find((entry) => {
                const source = normalize(entry.source);

                return entry.source.endsWith('/')
                    ? file.startsWith(source)
                    : file === source || file.startsWith(`${source}/`);
            });

            if (!mapping) {
                if (file.startsWith('src/')) {
                    return {
                        tests: [],
                        reasons,
                        requiresFullSuite: true,
                        fallbackReason: `No impact mapping exists for source file: ${changedFile}`,
                    };
                }

                return {
                    tests: [],
                    reasons,
                    requiresFullSuite: true,
                    fallbackReason: `Unrecognized changed file: ${changedFile}`,
                };
            }

            for (const testPath of mapping.tests) {
                selected.add(testPath);
            }

            reasons.push({
                file: changedFile,
                reason: `Mapped to ${mapping.tests.join(', ')}.`,
            });
        }

        const scopePaths = supportedTestScopes[normalizedScope];

        const scopedTests = [...selected]
            .filter((selectedPath) =>
                scopePaths.some((scopePath) => isWithinScope(selectedPath, scopePath)),
            )
            .sort();

        return {
            tests: scopedTests,
            reasons,
            requiresFullSuite: false,
        };
    }
}
