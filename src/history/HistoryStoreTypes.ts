import type { ExecutionReport } from '../reporting/types/ReportTypes';

export interface HistoryEntry {
    runId: string;
    scope: string;
    timestamp: string;
    report: ExecutionReport;
}

export interface HistoryRetentionPolicy {
    maxRuns: number;
    maxAgeDays: number;
}

export interface HistoryMergeResult {
    added: number;
    duplicates: number;
    expired: number;
    retained: number;
}

export const DEFAULT_HISTORY_RETENTION: HistoryRetentionPolicy = {
    maxRuns: 100,
    maxAgeDays: 90,
};
