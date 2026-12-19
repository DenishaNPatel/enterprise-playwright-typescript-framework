
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  ExecutionReport,
} from '../types/ReportTypes';

export class ReportManager {
  private readonly reportPath: string;

  constructor(
    reportPath: string =
      process.env.REPORT_JSON_PATH ??
      'reports/json/execution-report.json'
  ) {
    this.reportPath = path.resolve(reportPath);
  }

  /**
   * Generate and save the execution report.
   */
  async generateReport(
    report: ExecutionReport
  ): Promise<void> {
    const directory = path.dirname(this.reportPath);

    await mkdir(directory, { recursive: true });

    const reportContent = JSON.stringify(
      report,
      null,
      2
    );

    await writeFile(
      this.reportPath,
      reportContent,
      'utf-8'
    );
  }

  /**
   * Return the absolute report path.
   */
  getReportPath(): string {
    return this.reportPath;
  }
}
