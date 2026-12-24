import type { FlakinessPolicy, QuarantineDecision, TestStabilityMetrics } from './FlakinessTypes';

import { DEFAULT_FLAKINESS_POLICY } from './FlakinessTypes';

export class QuarantineManager {
    constructor(private readonly policy: FlakinessPolicy = DEFAULT_FLAKINESS_POLICY) {}

    evaluate(metrics: TestStabilityMetrics): QuarantineDecision {
        const base = {
            testId: metrics.testId,
            file: metrics.file,
            project: metrics.project,
        };

        if (metrics.totalRuns < this.policy.minimumRuns) {
            return {
                ...base,
                recommendation: 'monitor',
                reason: 'Insufficient historical executions.',
            };
        }

        if (
            metrics.flakyRuns >= this.policy.minimumFlakyRuns &&
            metrics.flakyRate >= this.policy.flakyRateThreshold
        ) {
            if (metrics.consecutivePasses >= this.policy.recoveryPasses) {
                return {
                    ...base,
                    recommendation: 'recovery-candidate',
                    reason: 'Recent consecutive passes indicate recovery.',
                };
            }

            return {
                ...base,
                recommendation: 'quarantine',
                reason:
                    `Flaky in ${metrics.flakyRuns}/${metrics.totalRuns} ` +
                    `runs (${metrics.flakyRate}%).`,
            };
        }

        if (metrics.failedRuns > 0 || metrics.flakyRuns > 0) {
            return {
                ...base,
                recommendation: 'monitor',
                reason: 'Failures or flaky outcomes require monitoring.',
            };
        }

        return {
            ...base,
            recommendation: 'none',
            reason: 'No instability detected.',
        };
    }
}
