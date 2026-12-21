# Dashboard Deployment Architecture

## 1. Overview

The framework uses GitHub Actions and GitHub Pages to automatically publish sanitized test execution dashboards.

The deployment pipeline provides visibility into current execution results and historical automation trends.

## 2. Deployment Objectives

- Automate dashboard generation and deployment.
- Publish sanitized execution metrics.
- Maintain historical execution records.
- Provide cross-browser execution visibility.
- Prevent duplicate historical records.
- Keep sensitive test information private.

## 3. Workflow Components

| Component                  | Responsibility                          |
| -------------------------- | --------------------------------------- |
| playwright-tests.yml       | Executes automated test suites          |
| deploy-dashboard.yml       | Deploys public dashboards               |
| build-public-dashboards.ts | Generates public dashboard content      |
| prepare-pages-site.ts      | Prepares the GitHub Pages site          |
| PublicMetrics              | Validates and aggregates public metrics |
| public-history.json        | Stores historical execution records     |

## 4. Deployment Architecture

```mermaid
flowchart TD
    A[GitHub Actions] --> B[Automated Test Suites]
    B --> C[Sanitized Metrics Artifacts]
    C --> D[Dashboard Deployment Workflow]
    D --> E[Metrics Validation]
    E --> F[Historical Data Restoration]
    F --> G[Historical Record Aggregation]
    G --> H[Current Dashboard]
    G --> I[Historical Dashboard]
    G --> J[gh-pages History]
    H --> K[GitHub Pages]
    I --> K
```

## 5. Automated Test Execution

The test execution workflow supports:

- API automation
- Chromium UI automation
- Firefox UI automation
- WebKit UI automation
- Integration testing

Each execution job generates reporting metrics for dashboard processing.

## 6. Dashboard Deployment Workflow

The deployment workflow performs the following operations:

1. Retrieves sanitized metrics artifacts.
2. Validates available execution metrics.
3. Restores existing historical records.
4. Merges new execution records.
5. Prevents duplicate historical entries.
6. Applies historical retention limits.
7. Generates current execution dashboards.
8. Generates historical trend dashboards.
9. Updates persistent historical data.
10. Deploys the generated site to GitHub Pages.

## 7. Historical Record Management

Historical execution records are maintained in the `gh-pages` branch.

### 7.1 Record Identification

Each historical record is identified using:

- Workflow run ID
- Workflow run attempt
- Execution job

These identifiers prevent duplicate records during repeated processing.

### 7.2 Retention Policy

- Historical data is stored in `public-history.json`.
- A maximum of 500 execution records is retained.
- New records are merged with existing records.
- Duplicate records are avoided.

## 8. Public Data Sanitization

Only validated aggregate execution metrics should be published.

### 8.1 Permitted Information

- Total test count
- Passed test count
- Failed test count
- Skipped test count
- Pass percentage
- Execution duration
- Test suite and browser statistics
- Historical execution trends

### 8.2 Restricted Information

The following information must not be published:

- Credentials
- Authentication tokens
- API secrets
- Environment secrets
- Raw error messages
- Screenshots
- Playwright traces
- Sensitive request and response payloads
- Private application URLs

## 9. GitHub Pages Deployment

GitHub Pages hosts the generated public dashboards.

The deployment provides access to:

- Current execution dashboard
- Historical execution dashboard
- Sanitized historical execution data

The dashboard deployment workflow manages the generated site and historical records.

## 10. Validation Strategy

The reporting pipeline validates:

- Public metrics structure
- Data sanitization
- Historical record aggregation
- Duplicate record prevention
- Historical retention limits
- Dashboard generation
- GitHub Pages deployment

Automated reporting tests and CI/CD workflows support this validation.

## 11. Deployment Verification

After a successful deployment, verify:

- Test execution workflow completed successfully.
- Dashboard deployment workflow completed successfully.
- Current dashboard displays execution metrics.
- Historical dashboard displays historical trends.
- Historical records are updated without duplicates.
- Public dashboards contain no sensitive information.

## 12. Troubleshooting

### 12.1 Missing Execution Metrics

Check:

- Test execution job status
- Metrics artifact generation
- Artifact upload conditions
- Artifact download configuration

### 12.2 Missing Historical Records

Check:

- Availability of the `gh-pages` branch
- Historical data restoration
- Record aggregation
- Deployment workflow logs

### 12.3 Dashboard Deployment Failure

Check:

- GitHub Actions workflow logs
- GitHub Pages configuration
- Workflow permissions
- Generated dashboard files
- Metrics validation results

## 13. Architecture Benefits

- Automated dashboard publication
- Reduced manual reporting effort
- Historical execution visibility
- Cross-browser reporting
- Centralized execution metrics
- Public data sanitization
- Maintainable reporting architecture

## 14. Conclusion

The dashboard deployment architecture integrates Playwright reporting, GitHub Actions, historical analytics, and GitHub Pages.

This architecture provides automated execution visibility while maintaining separation between detailed diagnostic evidence and publicly available aggregate metrics.
