import type { FlakinessAnalysis } from './FlakinessTypes';

export interface FlakinessGatePolicy {
    maxUnstableTests: number;
    maxAtRiskTests: number;
}

export interface FlakinessGateResult {
    passed: boolean;
    warnings: string[];
    errors: string[];
}

export const DEFAULT_FLAKINESS_GATE_POLICY: FlakinessGatePolicy = {
    maxUnstableTests: 0,
    maxAtRiskTests: 5,
};

export class FlakinessQualityGate {
    constructor(private readonly policy: FlakinessGatePolicy = DEFAULT_FLAKINESS_GATE_POLICY) {}

    evaluate(analysis: FlakinessAnalysis): FlakinessGateResult {
        const warnings: string[] = [];
        const errors: string[] = [];

        if (analysis.totalTests === 0) {
            warnings.push('No historical test observations available.');
        }

        if (analysis.insufficientDataTests > 0) {
            warnings.push(
                `${analysis.insufficientDataTests} tests have insufficient historical data.`,
            );
        }

        if (analysis.unstableTests > this.policy.maxUnstableTests) {
            errors.push(
                `Unstable tests: ${analysis.unstableTests}. ` +
                    `Allowed: ${this.policy.maxUnstableTests}.`,
            );
        }

        if (analysis.atRiskTests > this.policy.maxAtRiskTests) {
            errors.push(
                `At-risk tests: ${analysis.atRiskTests}. ` +
                    `Allowed: ${this.policy.maxAtRiskTests}.`,
            );
        }

        return {
            passed: errors.length === 0,
            warnings,
            errors,
        };
    }
}
