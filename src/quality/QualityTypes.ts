export type QualityStatus = 'passed' | 'failed';

export interface QualityCheckResult {
    name: string;
    status: QualityStatus;
    durationMs: number;
    details: string[];
}

export interface QualityReport {
    generatedAt: string;
    status: QualityStatus;
    checks: QualityCheckResult[];
    summary: {
        total: number;
        passed: number;
        failed: number;
    };
}
