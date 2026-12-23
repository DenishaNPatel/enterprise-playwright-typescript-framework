import { ChangeDetector } from './ChangeDetector';
import { TestImpactMapper } from './TestImpactMapper';
import { SelectionHistory } from './SelectionHistory';

import type {
    HistoricalTestRisk,
    SelectionOptions,
    TestScope,
    TestSelectionResult,
} from './SelectionTypes';

const RISK_THRESHOLD = 30;

const scopePaths: Record<TestScope, string[]> = {
    all: ['tests'],
    api: ['tests/api', 'tests/data-driven'],
    ui: ['tests/ui'],
    integration: ['tests/integration'],
};

function normalizeFile(file: string): string {
    return file.replace(/\\/g, '/').toLowerCase();
}

function isWithinScope(file: string, scope: TestScope): boolean {
    const normalizedFile = normalizeFile(file);

    return scopePaths[scope].some(
        (scopePath) => normalizedFile === scopePath || normalizedFile.startsWith(`${scopePath}/`),
    );
}

export class IntelligentTestSelector {
    private readonly changeDetector = new ChangeDetector();
    private readonly impactMapper = new TestImpactMapper();

    async select(options: SelectionOptions): Promise<TestSelectionResult> {
        const generatedAt = new Date().toISOString();
        const scope = options.scope ?? 'all';

        let changedFiles: string[];

        try {
            changedFiles = this.changeDetector.detectChanges(options.baseRef, options.headRef);
        } catch (error) {
            return this.fullSuite(
                [],
                `Git change detection failed: ${
                    error instanceof Error ? error.message : String(error)
                }`,
                generatedAt,
                [],
                scope,
            );
        }

        if (changedFiles.length === 0) {
            return this.fullSuite(
                [],
                'No changed files were detected. Running full regression for safety.',
                generatedAt,
                [],
                scope,
            );
        }

        const mapping = this.impactMapper.map(changedFiles, scope);

        if (mapping.requiresFullSuite) {
            return this.fullSuite(
                changedFiles,
                mapping.fallbackReason ?? 'Impact mapping requires full regression.',
                generatedAt,
                mapping.reasons,
                scope,
            );
        }

        let historicalRisks: HistoricalTestRisk[];

        try {
            const history = new SelectionHistory(options.historyPath);
            historicalRisks = await history.getHistoricalRisks();

            historicalRisks = historicalRisks.filter((risk) => {
                const matchesProject = !options.project || risk.project === options.project;

                return matchesProject && isWithinScope(risk.file, scope);
            });
        } catch {
            // Historical data is advisory and must not block selection.
            historicalRisks = [];
        }

        const selectedFiles = new Set(mapping.tests);

        for (const risk of historicalRisks) {
            if (risk.riskScore < RISK_THRESHOLD) {
                continue;
            }

            selectedFiles.add(risk.file);
        }

        return {
            mode: 'selective',
            selectedFiles: [...selectedFiles].sort(),
            changedFiles,
            reasons: mapping.reasons,
            historicalRisks,
            generatedAt,
        };
    }

    private fullSuite(
        changedFiles: string[],
        fallbackReason: string,
        generatedAt: string,
        reasons: TestSelectionResult['reasons'] = [],
        scope: TestScope = 'all',
    ): TestSelectionResult {
        return {
            mode: 'full',
            selectedFiles: scopePaths[scope],
            changedFiles,
            reasons,
            historicalRisks: [],
            fallbackReason,
            generatedAt,
        };
    }
}
