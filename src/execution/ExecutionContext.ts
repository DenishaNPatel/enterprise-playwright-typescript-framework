import { randomUUID } from 'node:crypto';

export interface ExecutionContext {
    runId: string;
    projectName: string;
    workerIndex: number;
    parallelIndex: number;
    testId: string;
    retry: number;
    executionId: string;
}

export class ExecutionContextFactory {
    static create(
        projectName: string,
        workerIndex: number,
        parallelIndex: number,
        testId: string,
        retry: number,
    ): ExecutionContext {
        const runId = process.env.GITHUB_RUN_ID ?? `local-${process.pid}`;

        return {
            runId,
            projectName,
            workerIndex,
            parallelIndex,
            testId,
            retry,
            executionId: `${runId}-${randomUUID()}`,
        };
    }
}
