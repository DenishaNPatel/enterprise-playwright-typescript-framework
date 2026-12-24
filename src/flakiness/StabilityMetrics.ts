import type {
    FlakinessPolicy,
    TestStabilityMetrics,
    TestStabilityObservation,
} from './FlakinessTypes';

import { DEFAULT_FLAKINESS_POLICY } from './FlakinessTypes';

export class StabilityMetrics {
    constructor(private readonly policy: FlakinessPolicy = DEFAULT_FLAKINESS_POLICY) {}

    calculate(observations: TestStabilityObservation[]): TestStabilityMetrics[] {
        const groups = new Map<string, TestStabilityObservation[]>();

        for (const observation of observations) {
            const key = JSON.stringify([
                observation.project,
                observation.file.replace(/\\/g, '/'),
                observation.testId,
            ]);

            const group = groups.get(key) ?? [];

            group.push(observation);
            groups.set(key, group);
        }

        return [...groups.values()]
            .map((group) => this.calculateGroup(group))
            .sort((a, b) => a.stabilityScore - b.stabilityScore || a.file.localeCompare(b.file));
    }

    private calculateGroup(observations: TestStabilityObservation[]): TestStabilityMetrics {
        const ordered = [...observations].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

        const first = ordered[0];
        const totalRuns = ordered.length;

        const passedRuns = ordered.filter((item) => item.outcome === 'passed').length;

        const failedRuns = ordered.filter((item) => item.outcome === 'failed').length;

        const flakyRuns = ordered.filter((item) => item.outcome === 'flaky').length;

        const totalRetries = ordered.reduce((sum, item) => sum + item.retries, 0);

        const percentage = (count: number): number =>
            Number(((count / totalRuns) * 100).toFixed(2));

        const flakyRate = percentage(flakyRuns);
        const failureRate = percentage(failedRuns);

        const stabilityScore = percentage(passedRuns);

        let consecutivePasses = 0;

        for (const observation of [...ordered].reverse()) {
            if (observation.outcome !== 'passed') {
                break;
            }

            consecutivePasses++;
        }

        let stabilityLevel: TestStabilityMetrics['stabilityLevel'];

        if (totalRuns < this.policy.minimumRuns) {
            stabilityLevel = 'insufficient-data';
        } else if (
            flakyRuns >= this.policy.minimumFlakyRuns &&
            flakyRate >= this.policy.flakyRateThreshold
        ) {
            stabilityLevel = 'unstable';
        } else if (failedRuns > 0 || flakyRuns > 0) {
            stabilityLevel = 'at-risk';
        } else {
            stabilityLevel = 'stable';
        }

        return {
            testId: first.testId,
            title: first.title,
            file: first.file.replace(/\\/g, '/'),
            project: first.project,

            totalRuns,
            passedRuns,
            failedRuns,
            flakyRuns,
            totalRetries,

            flakyRate,
            failureRate,
            stabilityScore,

            consecutivePasses,
            stabilityLevel,
        };
    }
}
