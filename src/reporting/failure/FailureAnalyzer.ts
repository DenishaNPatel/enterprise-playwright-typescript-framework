import type { TestErrorDetails } from '../types/ReportTypes';
import type { FailureAnalysis, FailureCategory } from '../types/ReportTypes';

import { FAILURE_RULES, type FailureRule } from './FailureCategories';

export class FailureAnalyzer {
    /**
     * Analyze one or more Playwright test errors.
     *
     * All matching rules are retained as diagnostic evidence.
     * The first matching rule becomes the primary diagnosis.
     */
    analyze(errors: TestErrorDetails[]): FailureAnalysis {
        const errorText = this.normalizeErrors(errors);

        if (!errorText) {
            return this.createUnknownAnalysis(
                'No usable error message was available for analysis.',
            );
        }

        const matchedRules = this.findMatchingRules(errorText);

        if (matchedRules.length === 0) {
            return this.createUnknownAnalysis(
                'The failure could not be classified using the available diagnostic rules.',
            );
        }

        return this.buildAnalysis(matchedRules);
    }

    /**
     * Combine error messages and stack traces into searchable text.
     */
    private normalizeErrors(errors: TestErrorDetails[]): string {
        return errors
            .flatMap((error) => [error.message, error.value, error.stack])
            .filter(
                (value): value is string => typeof value === 'string' && value.trim().length > 0,
            )
            .join('\n')
            .slice(0, 20_000);
    }

    /**
     * Return every rule that matches the normalized error.
     *
     * Rule order in FAILURE_RULES determines diagnostic priority.
     */
    private findMatchingRules(errorText: string): FailureRule[] {
        return FAILURE_RULES.filter((rule) => rule.pattern.test(errorText));
    }

    /**
     * Build a structured analysis from the matching rules.
     */
    private buildAnalysis(matchedRules: FailureRule[]): FailureAnalysis {
        const primaryRule = matchedRules[0];

        const probableCauses = this.getUniqueValues(
            matchedRules.flatMap((rule) => rule.probableCauses),
        );

        const recommendedActions = this.getUniqueValues(
            matchedRules.flatMap((rule) => rule.recommendedActions),
        );

        return {
            category: primaryRule.category,
            severity: this.getHighestSeverity(matchedRules),
            confidence: this.getHighestConfidence(matchedRules),
            summary: primaryRule.summary,
            probableCauses,
            recommendedActions,
            matchedRules: matchedRules.map((rule) => rule.id),
        };
    }

    /**
     * Select the highest severity among all matching rules.
     */
    private getHighestSeverity(rules: FailureRule[]): FailureAnalysis['severity'] {
        const severityPriority = {
            low: 1,
            medium: 2,
            high: 3,
            critical: 4,
        } as const;

        return rules.reduce((highest, rule) => {
            return severityPriority[rule.severity] > severityPriority[highest]
                ? rule.severity
                : highest;
        }, rules[0].severity);
    }

    /**
     * Select the strongest confidence among matching rules.
     *
     * This represents the strongest matching rule, not a
     * statistically calculated probability.
     */
    private getHighestConfidence(rules: FailureRule[]): FailureAnalysis['confidence'] {
        const confidencePriority = {
            low: 1,
            medium: 2,
            high: 3,
        } as const;

        return rules.reduce((highest, rule) => {
            return confidencePriority[rule.confidence] > confidencePriority[highest]
                ? rule.confidence
                : highest;
        }, rules[0].confidence);
    }

    /**
     * Remove duplicate causes and recommendations.
     */
    private getUniqueValues(values: string[]): string[] {
        return [...new Set(values)];
    }

    /**
     * Fallback analysis when no diagnostic rule matches.
     */
    private createUnknownAnalysis(summary: string): FailureAnalysis {
        return {
            category: 'unknown' satisfies FailureCategory,
            severity: 'medium',
            confidence: 'low',
            summary,
            probableCauses: [
                'The error does not match any configured diagnostic rule.',
                'The failure may require manual investigation.',
            ],
            recommendedActions: [
                'Review the complete error message and stack trace.',
                'Inspect the Playwright HTML report and execution trace.',
                'Add a diagnostic rule if this failure pattern occurs frequently.',
            ],
            matchedRules: [],
        };
    }
}

export const failureAnalyzer = new FailureAnalyzer();
