import fs from 'node:fs';
import path from 'node:path';

import {
    ArchitectureValidator,
    DependencyValidator,
    FrameworkHealthCheck,
    QualityGate,
} from '../../src/quality';

const rootDirectory = process.cwd();

const health = new FrameworkHealthCheck(rootDirectory);
const architecture = new ArchitectureValidator(rootDirectory);
const dependencies = new DependencyValidator(rootDirectory);
const gate = new QualityGate();

gate.runCheck('Required framework files', () => health.validateRequiredFiles());

gate.runCheck('Required framework directories', () => health.validateRequiredDirectories());

gate.runCheck('Module exports', () => architecture.validateModuleExports());

gate.runCheck('Test directory architecture', () => architecture.validateTestStructure());

gate.runCheck('Required dependencies', () => dependencies.validateRequiredDependencies());

gate.runCheck('Package lock file', () =>
    dependencies.validateLockFile() ? [] : ['package-lock.json is missing.'],
);

const report = gate.generateReport();

const outputDirectory = path.join(rootDirectory, 'test-results', 'quality');

fs.mkdirSync(outputDirectory, { recursive: true });

fs.writeFileSync(
    path.join(outputDirectory, 'framework-health.json'),
    JSON.stringify(report, null, 2),
    'utf8',
);

console.log('\n========== FRAMEWORK QUALITY REPORT ==========');

for (const check of report.checks) {
    console.log(`[${check.status.toUpperCase()}] ${check.name}`);

    for (const detail of check.details) {
        console.log(`  - ${detail}`);
    }
}

console.log('\nSummary:', report.summary);
console.log('Overall status:', report.status.toUpperCase());

if (report.status === 'failed') {
    process.exitCode = 1;
}
