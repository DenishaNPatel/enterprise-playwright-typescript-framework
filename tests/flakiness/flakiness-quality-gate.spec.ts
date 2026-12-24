import { expect, test } from '@playwright/test';

import { FlakinessQualityGate } from '../../src/flakiness/FlakinessQualityGate';

import type { FlakinessAnalysis } from '../../src/flakiness/FlakinessTypes';

function createAnalysis(overrides: Partial<FlakinessAnalysis> = {}): FlakinessAnalysis {
    return {
        generatedAt: new Date().toISOString(),
        totalTests: 0,
        stableTests: 0,
        atRiskTests: 0,
        unstableTests: 0,
        insufficientDataTests: 0,
        metrics: [],
        recommendations: [],
        ...overrides,
    };
}

test.describe('Flakiness Quality Gate', () => {
    const gate = new FlakinessQualityGate();

    test('should pass for stable tests', () => {
        const result = gate.evaluate(
            createAnalysis({
                totalTests: 10,
                stableTests: 10,
            }),
        );

        expect(result.passed).toBeTruthy();
        expect(result.errors).toHaveLength(0);
    });

    test('should warn when historical data is unavailable', () => {
        const result = gate.evaluate(createAnalysis());

        expect(result.passed).toBeTruthy();
        expect(result.warnings).toHaveLength(1);
    });

    test('should warn for insufficient historical data', () => {
        const result = gate.evaluate(
            createAnalysis({
                totalTests: 3,
                insufficientDataTests: 3,
            }),
        );

        expect(result.passed).toBeTruthy();
        expect(result.warnings).toHaveLength(1);
    });

    test('should fail when unstable tests exist', () => {
        const result = gate.evaluate(
            createAnalysis({
                totalTests: 1,
                unstableTests: 1,
            }),
        );

        expect(result.passed).toBeFalsy();
        expect(result.errors).toHaveLength(1);
    });

    test('should pass at the at-risk threshold', () => {
        const result = gate.evaluate(
            createAnalysis({
                totalTests: 5,
                atRiskTests: 5,
            }),
        );

        expect(result.passed).toBeTruthy();
    });

    test('should fail above the at-risk threshold', () => {
        const result = gate.evaluate(
            createAnalysis({
                totalTests: 6,
                atRiskTests: 6,
            }),
        );

        expect(result.passed).toBeFalsy();
        expect(result.errors).toHaveLength(1);
    });

    test('should support custom thresholds', () => {
        const customGate = new FlakinessQualityGate({
            maxUnstableTests: 2,
            maxAtRiskTests: 10,
        });

        const result = customGate.evaluate(
            createAnalysis({
                totalTests: 2,
                unstableTests: 2,
            }),
        );

        expect(result.passed).toBeTruthy();
    });
});
