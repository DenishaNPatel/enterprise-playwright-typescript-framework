export type SelectionMode = 'selective' | 'full';

export type TestScope = 'all' | 'api' | 'ui' | 'integration';

export interface SelectionOptions {
    baseRef: string;
    headRef: string;
    project?: string;
    scope?: TestScope;
    historyPath?: string;
}

export interface SelectionReason {
    file: string;
    reason: string;
}

export interface HistoricalTestRisk {
    file: string;
    testId: string;
    project: string;
    riskScore: number;
    failed: number;
    flaky: number;
    retries: number;
}

export interface TestSelectionResult {
    mode: SelectionMode;
    selectedFiles: string[];
    changedFiles: string[];
    reasons: SelectionReason[];
    historicalRisks: HistoricalTestRisk[];
    fallbackReason?: string;
    generatedAt: string;
}
