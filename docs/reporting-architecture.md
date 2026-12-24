# Reporting and Dashboard Architecture

## 1. Overview

The framework provides two complementary reporting layers:

- **Local reporting:** Detailed execution results and diagnostic evidence for debugging.
- **Public reporting:** Sanitized aggregate metrics published through GitHub Pages.

The reporting architecture supports automated execution reporting, historical trend analysis, failure classification, and public dashboard deployment.

## 2. Reporting Objectives

- Provide centralized test execution reporting.
- Calculate execution metrics automatically.
- Classify and analyze test failures.
- Capture diagnostic evidence.
- Maintain historical execution records.
- Publish sanitized dashboards through GitHub Pages.
- Prevent sensitive information from appearing in public reports.

## 3. Reporting Components

| Component                  | Responsibility                          |
| -------------------------- | --------------------------------------- |
| CustomReporter             | Collects Playwright execution results   |
| ExecutionMetrics           | Calculates execution statistics         |
| FailureAnalyzer            | Classifies test failures                |
| TestEvidenceManager        | Manages diagnostic evidence             |
| HistoricalAnalytics        | Maintains local execution history       |
| DashboardDataBuilder       | Prepares execution dashboard data       |
| HistoricalDashboardBuilder | Prepares historical trend data          |
| PublicMetrics              | Validates and aggregates public metrics |

## 4. Reporting Architecture

```mermaid
flowchart TD
    A[Playwright Test Execution] --> B[CustomReporter]
    B --> C[ExecutionMetrics]
    B --> D[FailureAnalyzer]
    B --> E[TestEvidenceManager]

    C --> F[Local Execution Report]
    D --> F
    E --> F

    F --> G[HistoricalAnalytics]
    F --> H[DashboardDataBuilder]
    G --> I[HistoricalDashboardBuilder]

    H --> J[Local Dashboard]
    I --> J

    C --> K[PublicMetrics]
    K --> L[Sanitized Metrics]
```

## 5. Public Dashboard Pipeline

```mermaid
flowchart TD
    A[GitHub Actions] --> B[API Tests]
    A --> C[UI Chromium]
    A --> D[UI Firefox]
    A --> E[UI WebKit]
    A --> F[Integration Tests]

    B --> G[Sanitized Metrics]
    C --> G
    D --> G
    E --> G
    F --> G

    G --> H[Dashboard Deployment Workflow]
    H --> I[Metrics Validation]
    I --> J[Historical Aggregation]
    J --> K[Current Dashboard]
    J --> L[Historical Dashboard]
    J --> M[gh-pages History]
    K --> N[GitHub Pages]
    L --> N
```

## 6. Local Reporting

Local reporting provides detailed execution information for debugging, investigation, and test analysis.

### 6.1 Execution Results

The framework collects:

- Total tests executed
- Passed tests
- Failed tests
- Skipped tests
- Execution duration
- Test status
- Failure details

### 6.2 Failure Analysis

Failure analysis helps identify recurring failure patterns and categorize unsuccessful test executions.

The analysis supports:

- Failure classification
- Error investigation
- Root cause analysis
- Identification of recurring failures

### 6.3 Diagnostic Evidence

Diagnostic evidence supports investigation of failed test executions.

Evidence may include:

- Screenshots
- Playwright traces
- Error messages
- Execution logs
- Test attachments

Diagnostic evidence is intended for local or appropriately controlled reporting and must not be included in public dashboards.

### 6.4 Local Historical Analytics

Historical analytics provides visibility into execution results across multiple test runs.

It supports:

- Execution history
- Pass-rate trends
- Failure trends
- Execution duration trends
- Test stability analysis

## 7. Public Reporting

Public reporting provides sanitized aggregate metrics through GitHub Pages.

The public dashboard is designed to demonstrate automation execution health without exposing sensitive framework or test information.

### 7.1 Published Metrics

Public dashboards may display:

- Total execution count
- Passed test count
- Failed test count
- Skipped test count
- Pass percentage
- Execution duration
- Historical execution trends
- Browser execution statistics

### 7.2 Data Sanitization

Public metrics must be validated before publication.

The public reporting layer must exclude:

- Credentials
- Authentication tokens
- API secrets
- Environment secrets
- Sensitive test data
- Raw error messages
- Screenshots
- Playwright traces
- Private application URLs
- Sensitive request and response payloads

Only explicitly permitted aggregate metrics should be published.

## 8. CI/CD Integration

GitHub Actions executes automated test suites and generates reporting artifacts.

The reporting pipeline supports:

- API test execution
- Chromium UI test execution
- Firefox UI test execution
- WebKit UI test execution
- Integration test execution

Each execution job produces sanitized metrics for dashboard aggregation.

The dashboard deployment workflow processes the available metrics and publishes the updated dashboards.

### 8.1 Workflow Responsibilities

| Workflow             | Responsibility                                       |
| -------------------- | ---------------------------------------------------- |
| Playwright Tests     | Executes automated test suites and generates metrics |
| Dashboard Deployment | Aggregates metrics and deploys public dashboards     |

### 8.2 Deployment Sequence

1. GitHub Actions triggers the test execution workflow.
2. Automated test suites execute.
3. The reporting framework generates execution metrics.
4. Sanitized metrics are uploaded as workflow artifacts.
5. The dashboard deployment workflow retrieves the artifacts.
6. Public metrics are validated.
7. Historical execution records are restored.
8. New execution records are merged.
9. Current and historical dashboards are generated.
10. Updated dashboards are deployed to GitHub Pages.

## 9. Historical Data Management

Historical records are maintained through the GitHub Pages deployment workflow.

### 9.1 Record Identification

Execution records are identified using:

- Workflow run ID
- Workflow run attempt
- Execution job

These identifiers support duplicate prevention during repeated deployments.

### 9.2 Historical Retention

- Historical data is maintained in the `gh-pages` branch.
- Public historical records are stored in `public-history.json`.
- Historical retention is limited to 500 execution records.
- New records are merged with existing historical records.
- Duplicate execution records are avoided.

### 9.3 Historical Data Flow

```mermaid
flowchart LR
    A[Existing Public History] --> C[Historical Aggregation]
    B[New Sanitized Metrics] --> C
    C --> D[Duplicate Prevention]
    D --> E[Retention Limit]
    E --> F[Updated Public History]
    F --> G[Historical Dashboard]
```

### 9.4 Local Persistent History

The framework maintains a separate persistent history store for
detailed execution analytics and test stability analysis.

Default location:

    reports/persistent-history/history.json

Each entry contains:

- Run ID
- Execution scope
- Execution timestamp
- Detailed execution report

The unique identity is the combination of scope and run ID.

Different scopes may share the same run ID without being
treated as duplicates.

### 9.5 Local History Retention

| Setting                  | Default |
| ------------------------ | ------- |
| Maximum retained records | 100     |
| Maximum record age       | 90 days |

Retention is applied during history merging.

### 9.6 History Merge

The merge script imports legacy execution reports into the
persistent history store.

Arguments:

    <source-directory> <scope> <destination-directory>

The destination directory is optional.

The PERSISTENT_HISTORY_DIRECTORY environment variable can
also configure the destination.

Persistent records take precedence over legacy records
with the same run ID.

### 9.7 Privacy Boundary

Local persistent history may contain detailed execution
information and must remain private.

Public GitHub Pages dashboards use a separate sanitized
metrics pipeline.

Raw persistent history must never be published to
GitHub Pages.

## 10. Dashboard Types

### 10.1 Current Execution Dashboard

The current execution dashboard provides a snapshot of the latest automated test execution.

It helps identify:

- Overall execution status
- Test pass percentage
- Failed test count
- Execution duration
- Execution results by test suite
- Browser execution results

### 10.2 Historical Dashboard

The historical dashboard provides visibility into execution performance over time.

It helps identify:

- Pass-rate improvements or regressions
- Recurring test failures
- Execution duration changes
- Browser-specific execution trends
- Overall automation stability

## 11. Reporting Design Principles

### 11.1 Separation of Responsibilities

Each reporting component has a clearly defined responsibility.

Metric calculation, failure analysis, evidence management, historical analytics, and dashboard generation are handled by separate components.

### 11.2 Reusability

Reporting components are designed to support multiple test suites and execution environments.

### 11.3 Maintainability

Modular reporting components simplify:

- Feature enhancements
- Debugging
- Unit testing
- Metric validation
- Dashboard maintenance

### 11.4 Data Privacy

Public dashboards must contain sanitized aggregate metrics only.

Sensitive execution information remains within controlled reporting locations.

### 11.5 Automation

Dashboard generation and deployment are integrated into the CI/CD pipeline to minimize manual reporting activities.

## 12. Validation Strategy

The reporting framework includes validation for:

- Execution metric calculations
- Failure classification
- Evidence management
- Dashboard data generation
- Public data sanitization
- Historical record aggregation
- Duplicate record prevention
- Historical retention
- Dashboard deployment

Validation is performed through automated tests and CI/CD workflows.

## 13. Architecture Benefits

- Centralized execution reporting
- Separation of reporting responsibilities
- Reusable reporting components
- Automated dashboard deployment
- Historical execution visibility
- Improved failure investigation
- Public data sanitization
- Cross-browser execution visibility
- Reduced manual reporting effort
- Improved automation maintainability

## 14. Conclusion

The reporting architecture provides a scalable foundation for local execution reporting and public dashboard publication.

By combining Playwright reporting, sanitized metrics, historical analytics, GitHub Actions, and GitHub Pages, the framework supports automated reporting while maintaining clear separation between diagnostic information and publicly available execution statistics.
