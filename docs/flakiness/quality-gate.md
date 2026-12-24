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

Legacy execution reports are stored under:

    reports/history/runs/

Persistent execution history is stored under:

    reports/persistent-history/history.json

Flakiness analysis is generated under:

    reports/flakiness/flakiness-report.json

### History Identification

Persistent executions are identified by scope and run ID.

Executions sharing a run ID but belonging to different
scopes are retained independently.

Persistent history takes precedence over matching
legacy reports.

### Retention

The default persistent history retention policy is:

- Maximum 100 records.
- Maximum age of 90 days.

### CI Persistence

Fresh CI runners do not automatically retain local files.

Persistent history must be explicitly restored before
analysis and saved after merging.

The merge script provides configurable source, scope
and destination arguments.

Public dashboard history remains separate from detailed
local execution history.

Only sanitized aggregate metrics may be published
through GitHub Pages.

## Quarantine Policy

Quarantine decisions are recommendations only.

The framework does not automatically disable, skip or remove
tests based on flakiness analysis.

## Recovery

Tests demonstrating the configured number of consecutive
successful runs can become recovery candidates.

Review recovery recommendations before removing quarantine
labels or restoring previously quarantined tests.
