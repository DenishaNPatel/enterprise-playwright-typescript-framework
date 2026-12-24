# Flakiness Quality Gate

## Purpose

The flakiness quality gate evaluates historical test stability
and identifies tests requiring investigation.

## Architecture

Execution Reports
-> FlakinessHistory
-> FlakinessDetector
-> StabilityMetrics
-> QuarantineManager
-> FlakinessAnalysis
-> FlakinessQualityGate

## Detection Policy

| Setting                 | Default |
| ----------------------- | ------- |
| Minimum historical runs | 5       |
| Flaky rate threshold    | 20%     |
| Minimum flaky runs      | 2       |
| Recovery passes         | 3       |

## Quality Gate Policy

| Setting                | Default |
| ---------------------- | ------- |
| Maximum unstable tests | 0       |
| Maximum at-risk tests  | 5       |

## Stability Levels

- stable: Test satisfies stability requirements.
- at-risk: Test requires monitoring.
- unstable: Test exhibits significant instability.
- insufficient-data: More historical runs are required.

## Gate Behaviour

- Stable tests: Pass.
- Excessive unstable tests: Fail.
- Excessive at-risk tests: Fail.
- Insufficient data: Warn.
- Missing report: Warn and skip.
- Invalid report: Fail.

## Local Execution

Generate the report by executing Playwright tests.

Run:

    npm run validate:flakiness

Custom report location:

    npm run validate:flakiness -- path/to/report.json

## CI Integration

The quality gate runs after API, UI and integration tests.

Raw flakiness reports are uploaded only for private repositories.

Each browser and test scope is evaluated independently.

## Historical Data

Historical reports are stored under:

    reports/history/runs/

Flakiness analysis is generated under:

    reports/flakiness/flakiness-report.json

Fresh CI runners do not automatically retain historical runs.
Persistent history restoration must be implemented separately
before enforcing meaningful multi-run stability thresholds.

## Quarantine Policy

Quarantine decisions are recommendations only.

The framework does not automatically disable, skip or remove
tests based on flakiness analysis.

## Recovery

Tests demonstrating the configured number of consecutive
successful runs can become recovery candidates.

Review recovery recommendations before removing quarantine
labels or restoring previously quarantined tests.
