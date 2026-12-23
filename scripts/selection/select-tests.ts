import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { IntelligentTestSelector } from '../../src/selection/IntelligentTestSelector';

import type { TestScope } from '../../src/selection/SelectionTypes';

function getArgument(name: string): string | undefined {
    const index = process.argv.indexOf(name);

    return index >= 0 ? process.argv[index + 1] : undefined;
}

const shouldRun = process.argv.includes('--run');

const baseRef =
    getArgument('--base') ??
    (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : 'origin/main');

const headRef = getArgument('--head') ?? 'HEAD';
const project = getArgument('--project');
const scopeArgument = getArgument('--scope') ?? 'all';
const historyPath = getArgument('--history');

const outputPath = getArgument('--output') ?? 'test-results/selection-report.json';

const validScopes: TestScope[] = ['all', 'api', 'ui', 'integration'];

async function main(): Promise<void> {
    if (!validScopes.includes(scopeArgument as TestScope)) {
        throw new Error(
            `Invalid scope "${scopeArgument}". Supported scopes: ${validScopes.join(', ')}`,
        );
    }

    if (project !== undefined && !project.trim()) {
        throw new Error('Project name cannot be empty.');
    }

    const scope = scopeArgument as TestScope;

    const selector = new IntelligentTestSelector();

    const result = await selector.select({
        baseRef,
        headRef,
        project,
        scope,
        historyPath,
    });

    console.log('\n========== INTELLIGENT TEST SELECTION ==========');
    console.log(`Mode: ${result.mode}`);
    console.log(`Base: ${baseRef}`);
    console.log(`Head: ${headRef}`);
    console.log(`Scope: ${scope}`);
    console.log(`Project: ${project ?? 'all projects'}`);
    console.log(`Changed files: ${result.changedFiles.length}`);
    console.log(`Selected paths: ${result.selectedFiles.length}`);

    if (result.fallbackReason) {
        console.log(`Fallback reason: ${result.fallbackReason}`);
    }

    console.log('\nSelected tests:');

    if (result.selectedFiles.length === 0) {
        console.log('  No affected tests in this scope.');
    } else {
        for (const file of result.selectedFiles) {
            console.log(`  - ${file}`);
        }
    }

    console.log('\nHistorical risk candidates:');

    const riskCandidates = result.historicalRisks.filter((item) => item.riskScore >= 30);

    if (riskCandidates.length === 0) {
        console.log('  No high-risk historical tests identified.');
    } else {
        for (const risk of riskCandidates) {
            console.log(
                `  - ${risk.file} | Project: ${risk.project} | Risk: ${risk.riskScore} | Failed: ${risk.failed} | Flaky: ${risk.flaky} | Retries: ${risk.retries}`,
            );
        }
    }

    const absoluteOutputPath = path.resolve(outputPath);

    await mkdir(path.dirname(absoluteOutputPath), {
        recursive: true,
    });

    await writeFile(absoluteOutputPath, JSON.stringify(result, null, 4), 'utf-8');

    console.log(`\nSelection report: ${absoluteOutputPath}`);

    if (!shouldRun) {
        console.log('\nPreview only. Use --run to execute the selected tests.');
        return;
    }

    if (result.selectedFiles.length === 0) {
        console.log('\nNo affected tests. Execution skipped successfully.');
        return;
    }

    const testArguments = ['playwright', 'test', ...result.selectedFiles];

    if (project) {
        testArguments.push('--project', project);
    }

    console.log('\nExecuting: npx ' + testArguments.join(' '));

    const execution = spawnSync('npx', testArguments, {
        stdio: 'inherit',
        shell: process.platform === 'win32',
        windowsHide: true,
    });

    if (execution.error) {
        throw execution.error;
    }

    process.exitCode = execution.status ?? 1;
}

main().catch((error: unknown) => {
    console.error(
        '\nIntelligent test selection failed:',
        error instanceof Error ? error.message : String(error),
    );

    process.exitCode = 1;
});
