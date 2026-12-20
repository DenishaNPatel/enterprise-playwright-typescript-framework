
import {
  mkdir,
  readFile,
  writeFile,
  copyFile
} from 'node:fs/promises';

import path from 'node:path';

import type { ExecutionReport } from '../types/ReportTypes';

import { dashboardDataBuilder } from './DashboardDataBuilder';

export class DashboardGenerator {
  private readonly reportPath: string;
  private readonly outputDirectory: string;
  private readonly templatePath: string;
  private readonly assetsDirectory: string;

  constructor(
    reportPath = 'reports/json/execution-report.json',
    outputDirectory = 'reports/html'
  ) {
    this.reportPath = path.resolve(reportPath);
    this.outputDirectory = path.resolve(outputDirectory);

    this.templatePath = path.resolve(
  process.cwd(),
  'src/reporting/dashboard/templates/dashboard.html'
);

this.assetsDirectory = path.resolve(
  process.cwd(),
  'src/reporting/dashboard/assets'
);;
  }

  async generate(): Promise<string> {
    await mkdir(this.outputDirectory, {
      recursive: true
    });

    const report = await this.loadExecutionReport();

    const dashboardData = dashboardDataBuilder.build(report);

    await this.generateDashboardData(dashboardData);

    await this.copyDashboardAssets();

    const dashboardPath = await this.generateHtml();

    return dashboardPath;
  }

  private async loadExecutionReport(): Promise<ExecutionReport> {
    try {
      const content = await readFile(
        this.reportPath,
        'utf-8'
      );

      return JSON.parse(content) as ExecutionReport;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : String(error);

      throw new Error(
        `Failed to load execution report from ${this.reportPath}: ${message}`, {
        cause: error
       }
      );
    }
  }

  private async generateDashboardData(
    dashboardData: ReturnType<typeof dashboardDataBuilder.build>
  ): Promise<void> {
    const dataPath = path.join(
      this.outputDirectory,
      'dashboard-data.json'
    );

    await writeFile(
      dataPath,
      JSON.stringify(dashboardData, null, 2),
      'utf-8'
    );
  }

  private async copyDashboardAssets(): Promise<void> {
    const assetsOutputDirectory = path.join(
      this.outputDirectory,
      'assets'
    );

    await mkdir(assetsOutputDirectory, {
      recursive: true
    });

    const cssSource = path.join(
      this.assetsDirectory,
      'dashboard.css'
    );

    const jsSource = path.join(
      this.assetsDirectory,
      'dashboard.js'
    );

    await Promise.all([
      copyFile(
        cssSource,
        path.join(assetsOutputDirectory, 'dashboard.css')
      ),
      copyFile(
        jsSource,
        path.join(assetsOutputDirectory, 'dashboard.js')
      )
    ]);
  }

  private async generateHtml(): Promise<string> {
    const template = await readFile(
      this.templatePath,
      'utf-8'
    );

    const dashboardPath = path.join(
      this.outputDirectory,
      'index.html'
    );

    await writeFile(
      dashboardPath,
      template,
      'utf-8'
    );

    return dashboardPath;
  }
}

export const dashboardGenerator = new DashboardGenerator();
