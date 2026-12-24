import type { TestExecutionRecord } from '../reporting/types/ReportTypes';

import type {
    FlakinessAnalysis,
    FlakinessPolicy,
    TestStabilityObservation,
} from './FlakinessTypes';

import { DEFAULT_FLAKINESS_POLICY } from './FlakinessTypes';
import { StabilityMetrics } from './StabilityMetrics';
import { QuarantineManager } from './QuarantineManager';

export class FlakinessDetector {
    private readonly metrics: StabilityMetrics;
    private readonly quarantineManager: QuarantineManager;

    constructor(policy: FlakinessPolicy = DEFAULT_FLAKINESS_POLICY) {
        this.metrics = new StabilityMetrics(policy);
        this.quarantineManager = new QuarantineManager(policy);
    }

    /**
     * Convert retry attempts into one observation per test and project.
     */
    extractObservations(
        records: TestExecutionRecord[],
        runId: string,
        timestamp: string,
    ): TestStabilityObservation[] {
        const groups = new Map<string, TestExecutionRecord[]>();

        for (const record of records) {
            const key = JSON.stringify([
                record.project,
                record.file.replace(/\\/g, '/'),
                record.testId,
            ]);

            const attempts = groups.get(key) ?? [];

            attempts.push(record);
            groups.set(key, attempts);
        }

        const observations: TestStabilityObservation[] = [];

        for (const attempts of groups.values()) {
            const ordered = [...attempts].sort((a, b) => a.retry - b.retry);

            const finalAttempt = ordered[ordered.length - 1];

            if (
                finalAttempt.status === 'skipped' ||
                finalAttempt.status === 'interrupted' ||
                finalAttempt.outcome === 'skipped'
            ) {
                continue;
            }

            const outcome =
                finalAttempt.outcome === 'flaky'
                    ? 'flaky'
                    : finalAttempt.outcome === 'unexpected'
                      ? 'failed'
                      : 'passed';

            observations.push({
                testId: finalAttempt.testId,
                title: finalAttempt.title,
                file: finalAttempt.file.replace(/\\/g, '/'),
                project: finalAttempt.project,
                runId,
                timestamp,
                outcome,
                retries: Math.max(0, ordered.length - 1),
            });
        }

        return observations;
    }

    analyze(observations: TestStabilityObservation[]): FlakinessAnalysis {
        const metrics = this.metrics.calculate(observations);

        return {
            generatedAt: new Date().toISOString(),
            totalTests: metrics.length,

            stableTests: metrics.filter((item) => item.stabilityLevel === 'stable').length,

            atRiskTests: metrics.filter((item) => item.stabilityLevel === 'at-risk').length,

            unstableTests: metrics.filter((item) => item.stabilityLevel === 'unstable').length,

            insufficientDataTests: metrics.filter(
                (item) => item.stabilityLevel === 'insufficient-data',
            ).length,

            metrics,

            recommendations: metrics.map((item) => this.quarantineManager.evaluate(item)),
        };
    }
}
