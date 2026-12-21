import { test, expect } from '@playwright/test';

import {
    ArchitectureValidator,
    DependencyValidator,
    FrameworkHealthCheck,
    QualityGate,
} from '../../src/quality';

test.describe('Framework Quality Validation', () => {
    const rootDirectory = process.cwd();

    test('should find all required files', () => {
        const validator = new FrameworkHealthCheck(rootDirectory);

        expect(validator.validateRequiredFiles()).toEqual([]);
    });

    test('should find all required directories', () => {
        const validator = new FrameworkHealthCheck(rootDirectory);

        expect(validator.validateRequiredDirectories()).toEqual([]);
    });

    test('should validate module exports', () => {
        const validator = new ArchitectureValidator(rootDirectory);

        expect(validator.validateModuleExports()).toEqual([]);
    });

    test('should validate test directory structure', () => {
        const validator = new ArchitectureValidator(rootDirectory);

        expect(validator.validateTestStructure()).toEqual([]);
    });

    test('should find required dependencies and lock file', () => {
        const validator = new DependencyValidator(rootDirectory);

        expect(validator.validateRequiredDependencies()).toEqual([]);

        expect(validator.validateLockFile()).toBe(true);
    });
});

test.describe('Quality Gate', () => {
    test('should generate a passing report', () => {
        const gate = new QualityGate();

        gate.runCheck('Architecture', () => []);
        gate.runCheck('Dependencies', () => []);

        const report = gate.generateReport();

        expect(report.status).toBe('passed');
        expect(report.summary.total).toBe(2);
        expect(report.summary.passed).toBe(2);
        expect(report.summary.failed).toBe(0);
    });

    test('should detect failed checks', () => {
        const gate = new QualityGate();

        gate.runCheck('Missing file', () => ['Missing configuration file']);

        const report = gate.generateReport();

        expect(report.status).toBe('failed');
        expect(report.summary.failed).toBe(1);
        expect(report.checks[0].details).toContain('Missing configuration file');
    });

    test('should capture unexpected validation errors', () => {
        const gate = new QualityGate();

        gate.runCheck('Unexpected error', () => {
            throw new Error('Validation failure');
        });

        const report = gate.generateReport();

        expect(report.status).toBe('failed');
        expect(report.checks[0].details).toContain('Validation failure');
    });
});
