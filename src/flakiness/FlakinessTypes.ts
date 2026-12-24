export type StabilityLevel = 'stable' | 'at-risk' | 'unstable' | 'insufficient-data';

export type QuarantineRecommendation = 'none' | 'monitor' | 'quarantine' | 'recovery-candidate';

export interface FlakinessPolicy {
    minimumRuns: number;
    flakyRateThreshold: number;
    minimumFlakyRuns: number;
    recoveryPasses: number;
}

export interface TestStabilityObservation {
    testId: string;
    title: string;
    file: string;
    project: string;
    runId: string;
    timestamp: string;
    outcome: 'passed' | 'failed' | 'flaky';
    retries: number;
}

export interface TestStabilityMetrics {
    testId: string;
    title: string;
    file: string;
    project: string;

    totalRuns: number;
    passedRuns: number;
    failedRuns: number;
    flakyRuns: number;
    totalRetries: number;

    flakyRate: number;
    failureRate: number;
    stabilityScore: number;

    consecutivePasses: number;
    stabilityLevel: StabilityLevel;
}

export interface QuarantineDecision {
    testId: string;
    file: string;
    project: string;
    recommendation: QuarantineRecommendation;
    reason: string;
}

export interface FlakinessAnalysis {
    generatedAt: string;
    totalTests: number;
    stableTests: number;
    atRiskTests: number;
    unstableTests: number;
    insufficientDataTests: number;
    metrics: TestStabilityMetrics[];
    recommendations: QuarantineDecision[];
}

export const DEFAULT_FLAKINESS_POLICY: FlakinessPolicy = {
    minimumRuns: 5,
    flakyRateThreshold: 20,
    minimumFlakyRuns: 2,
    recoveryPasses: 3,
};
