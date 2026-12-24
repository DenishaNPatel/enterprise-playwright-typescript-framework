import { readFile } from 'node:fs/promises';

import { z } from 'zod';

import { FlakinessQualityGate } from '../../src/flakiness/FlakinessQualityGate';
import type { FlakinessAnalysis } from '../../src/flakiness/FlakinessTypes';

const countSchema = z.number().int().nonnegative();

const stabilityMetricsSchema = z.object({
    testId: z.string(),
    title: z.string(),
    file: z.string(),
    project: z.string(),

    totalRuns: countSchema,
    passedRuns: countSchema,
    failedRuns: countSchema,
    flakyRuns: countSchema,
    totalRetries: countSchema,

    flakyRate: z.number(),
    failureRate: z.number(),
    stabilityScore: z.number(),

    consecutivePasses: countSchema,

    stabilityLevel: z.enum(['stable', 'at-risk', 'unstable', 'insufficient-data']),
});

const quarantineDecisionSchema = z.object({
    testId: z.string(),
    file: z.string(),
    project: z.string(),

    recommendation: z.enum(['none', 'monitor', 'quarantine', 'recovery-candidate']),

    reason: z.string(),
});

const reportSchema = z.object({
    generatedAt: z.string(),
    totalTests: countSchema,
    stableTests: countSchema,
    atRiskTests: countSchema,
    unstableTests: countSchema,
    insufficientDataTests: countSchema,
    metrics: z.array(stabilityMetricsSchema),
    recommendations: z.array(quarantineDecisionSchema),
});

const reportPath = process.argv[2] ?? 'reports/flakiness/flakiness-report.json';

async function main(): Promise<void> {
    let content: string;

    try {
        content = await readFile(reportPath, 'utf-8');
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            console.warn('Flakiness report unavailable. Gate skipped.');
            return;
        }

        throw error;
    }

    const report: FlakinessAnalysis = reportSchema.parse(JSON.parse(content));

    const countedTests =
        report.stableTests +
        report.atRiskTests +
        report.unstableTests +
        report.insufficientDataTests;

    if (countedTests !== report.totalTests) {
        throw new Error('Flakiness report contains inconsistent test counts.');
    }

    const gate = new FlakinessQualityGate();
    const result = gate.evaluate(report);

    console.log('\n=== Flakiness Quality Gate ===');
    console.log(`Total tests: ${report.totalTests}`);
    console.log(`Stable: ${report.stableTests}`);
    console.log(`At risk: ${report.atRiskTests}`);
    console.log(`Unstable: ${report.unstableTests}`);
    console.log(`Insufficient data: ${report.insufficientDataTests}`);

    for (const warning of result.warnings) {
        console.warn(`WARNING: ${warning}`);
    }

    for (const error of result.errors) {
        console.error(`ERROR: ${error}`);
    }

    console.log(`Quality gate: ${result.passed ? 'PASSED' : 'FAILED'}`);

    if (!result.passed) {
        process.exitCode = 1;
    }
}

main().catch((error: unknown) => {
    console.error('Flakiness quality gate failed:', error);
    process.exitCode = 1;
});
