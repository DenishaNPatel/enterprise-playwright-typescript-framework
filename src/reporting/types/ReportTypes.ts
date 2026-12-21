export type TestExecutionStatus = 'passed' | 'failed' | 'timedOut' | 'skipped' | 'interrupted';

export type TestOutcome = 'expected' | 'unexpected' | 'flaky' | 'skipped';

export interface TestErrorDetails {
    message?: string;
    stack?: string;
    value?: string;
}

export interface TestAttachmentDetails {
    name: string;
    contentType: string;
    path?: string;
}

export interface TestAnnotationDetails {
    type: string;
    description?: string;
}

export interface TestExecutionRecord {
    testId: string;
    title: string;
    titlePath: string[];
    file: string;
    line: number;
    column: number;

    project: string;

    status: TestExecutionStatus;
    outcome: TestOutcome;

    retry: number;
    durationMs: number;
    startTime: string;

    errors: TestErrorDetails[];
    attachments: TestAttachmentDetails[];
    annotations: TestAnnotationDetails[];

    failureAnalysis?: FailureAnalysis;

    evidence?: TestEvidence[];
}

export interface ExecutionSummary {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    interrupted: number;
    totalAttempts: number;
    totalRetries: number;
}

export interface ExecutionReport {
    framework: string;
    reportVersion: string;
    startTime: string;
    endTime: string;
    durationMs: number;
    overallStatus: string;

    summary: ExecutionSummary;

    analytics: ExecutionAnalytics;

    tests: TestExecutionRecord[];

    evidenceSummary?: TestEvidenceSummary;
}

export interface ProjectExecutionMetrics {
    project: string;
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    interrupted: number;
    passRate: number;
    averageDurationMs: number;
}

export interface SlowTestMetric {
    testId: string;
    title: string;
    file: string;
    project: string;
    durationMs: number;
}

export interface ExecutionAnalytics {
    passRate: number;
    failureRate: number;
    flakyRate: number;

    averageTestDurationMs: number;
    totalTestExecutionDurationMs: number;

    totalRetries: number;

    statusDistribution: {
        passed: number;
        failed: number;
        skipped: number;
        flaky: number;
        interrupted: number;
    };

    projectMetrics: ProjectExecutionMetrics[];

    slowestTests: SlowTestMetric[];
}

// ============================================
// Failure Analysis Types
// ============================================

export type FailureCategory =
    | 'assertion'
    | 'locator'
    | 'timeout'
    | 'navigation'
    | 'network'
    | 'api'
    | 'test-data'
    | 'configuration'
    | 'environment'
    | 'unknown';

export type FailureSeverity = 'low' | 'medium' | 'high' | 'critical';

export type FailureConfidence = 'low' | 'medium' | 'high';

export interface FailureAnalysis {
    category: FailureCategory;

    severity: FailureSeverity;

    confidence: FailureConfidence;

    summary: string;

    probableCauses: string[];

    recommendedActions: string[];

    matchedRules: string[];
}

// ============================================
// Test Evidence Management Types
// ============================================

export type EvidenceType = 'screenshot' | 'video' | 'trace' | 'attachment' | 'other';

export type EvidenceStatus = 'available' | 'missing' | 'unavailable';

export interface TestEvidence {
    evidenceId: string;

    testId: string;

    testTitle: string;

    project: string;

    type: EvidenceType;

    name: string;

    contentType: string;

    filePath?: string;

    sizeBytes?: number;

    status: EvidenceStatus;

    capturedAt: string;
}

export interface TestEvidenceSummary {
    totalEvidence: number;

    screenshots: number;

    videos: number;

    traces: number;

    attachments: number;

    other: number;

    available: number;

    missing: number;

    unavailable: number;
}

export interface DashboardKpi {
    label: string;
    value: number;
    percentage?: number;
}

export interface DashboardChartData {
    labels: string[];
    values: number[];
}

export interface DashboardProjectData {
    project: string;
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    passRate: number;
    averageDurationMs: number;
}

export interface DashboardFailureData {
    category: string;
    count: number;
}

export interface DashboardSlowTest {
    title: string;
    file: string;
    project: string;
    durationMs: number;
}

export interface DashboardData {
    framework: string;
    reportVersion: string;
    overallStatus: string;
    startTime: string;
    endTime: string;
    durationMs: number;

    kpis: DashboardKpi[];

    statusDistribution: DashboardChartData;

    projectMetrics: DashboardProjectData[];

    failureCategories: DashboardFailureData[];

    slowestTests: DashboardSlowTest[];

    evidenceSummary: {
        totalEvidence: number;
        available: number;
        missing: number;
        unavailable: number;
    };

    generatedAt: string;
}

/**
 * Represents one historical test execution.
 */
export interface HistoricalExecutionRecord {
    runId: string;

    framework: string;

    reportVersion: string;

    startTime: string;

    endTime: string;

    durationMs: number;

    overallStatus: string;

    summary: ExecutionSummary;

    analytics: ExecutionAnalytics;

    evidenceSummary?: TestEvidenceSummary;

    reportPath: string;

    recordedAt: string;
}

/**
 * Stores all historical execution records.
 */
export interface ExecutionHistory {
    historyVersion: string;

    totalRuns: number;

    lastUpdated: string;

    executions: HistoricalExecutionRecord[];
}

/**
 * Pass-rate trend across historical executions.
 */
export interface PassRateTrend {
    runId: string;

    executionDate: string;

    passRate: number;

    totalTests: number;

    passed: number;

    failed: number;
}

/**
 * Failure trend across historical executions.
 */
export interface FailureTrend {
    runId: string;

    executionDate: string;

    failureRate: number;

    failed: number;

    totalTests: number;
}

/**
 * Flaky test trend across historical executions.
 */
export interface FlakyTestTrend {
    runId: string;

    executionDate: string;

    flakyRate: number;

    flakyTests: number;

    totalTests: number;
}

/**
 * Execution duration trend.
 */
export interface ExecutionDurationTrend {
    runId: string;

    executionDate: string;

    durationMs: number;

    averageTestDurationMs: number;
}

/**
 * Aggregated historical analytics.
 */
export interface HistoricalAnalyticsSummary {
    totalRuns: number;

    averagePassRate: number;

    averageFailureRate: number;

    averageFlakyRate: number;

    averageExecutionDurationMs: number;

    passRateTrend: PassRateTrend[];

    failureTrend: FailureTrend[];

    flakyTestTrend: FlakyTestTrend[];

    executionDurationTrend: ExecutionDurationTrend[];
}

export type PublicPassRateTrend = Omit<PassRateTrend, 'runId'>;

export type PublicFailureTrend = Omit<FailureTrend, 'runId'>;

export type PublicFlakyTestTrend = Omit<FlakyTestTrend, 'runId'>;

export type PublicExecutionDurationTrend = Omit<ExecutionDurationTrend, 'runId'>;

export interface HistoricalDashboardData {
    totalRuns: number;
    averagePassRate: number;
    averageFailureRate: number;
    averageFlakyRate: number;
    averageExecutionDurationMs: number;

    passRateTrend: PublicPassRateTrend[];
    failureTrend: PublicFailureTrend[];
    flakyTestTrend: PublicFlakyTestTrend[];
    executionDurationTrend: PublicExecutionDurationTrend[];
    generatedAt: string;
}
