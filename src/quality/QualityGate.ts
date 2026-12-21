import type { QualityCheckResult, QualityReport } from './QualityTypes';

export class QualityGate {
    private readonly checks: QualityCheckResult[] = [];

    runCheck(name: string, validate: () => string[]): QualityCheckResult {
        const start = Date.now();

        let details: string[];

        try {
            details = validate();
        } catch (error) {
            details = [error instanceof Error ? error.message : String(error)];
        }

        const result: QualityCheckResult = {
            name,
            status: details.length === 0 ? 'passed' : 'failed',
            durationMs: Date.now() - start,
            details,
        };

        this.checks.push(result);

        return result;
    }

    generateReport(): QualityReport {
        const passed = this.checks.filter((check) => check.status === 'passed').length;

        const failed = this.checks.length - passed;

        return {
            generatedAt: new Date().toISOString(),
            status: failed === 0 ? 'passed' : 'failed',
            checks: [...this.checks],
            summary: {
                total: this.checks.length,
                passed,
                failed,
            },
        };
    }
}
