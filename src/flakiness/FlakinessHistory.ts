import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';

import path from 'node:path';

import type { ExecutionReport } from '../reporting/types/ReportTypes';

import type { FlakinessAnalysis, TestStabilityObservation } from './FlakinessTypes';

import { FlakinessDetector } from './FlakinessDetector';

export class FlakinessHistory {
    private readonly detector = new FlakinessDetector();

    constructor(
        private readonly runsDirectory = 'reports/history/runs',
        private readonly outputDirectory = 'reports/flakiness',
    ) {}

    async loadObservations(): Promise<TestStabilityObservation[]> {
        let files: string[];

        try {
            const entries = await readdir(this.runsDirectory, {
                withFileTypes: true,
            });

            files = entries
                .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
                .map((entry) => entry.name)
                .sort();
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                return [];
            }

            throw error;
        }

        const observations: TestStabilityObservation[] = [];

        for (const file of files) {
            const content = await readFile(path.join(this.runsDirectory, file), 'utf-8');

            const report = JSON.parse(content) as ExecutionReport & {
                runId?: string;
            };

            if (!Array.isArray(report.tests) || typeof report.endTime !== 'string') {
                throw new Error(`Invalid execution report: ${file}`);
            }

            observations.push(
                ...this.detector.extractObservations(
                    report.tests,
                    report.runId ?? file,
                    report.endTime,
                ),
            );
        }

        return observations;
    }

    async generate(): Promise<FlakinessAnalysis> {
        const observations = await this.loadObservations();

        return this.detector.analyze(observations);
    }

    async saveReport(): Promise<string> {
        const analysis = await this.generate();

        await mkdir(this.outputDirectory, { recursive: true });

        const outputPath = path.join(this.outputDirectory, 'flakiness-report.json');

        await writeFile(outputPath, JSON.stringify(analysis, null, 2), 'utf-8');

        return outputPath;
    }
}
