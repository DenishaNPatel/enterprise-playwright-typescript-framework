# Enterprise Playwright TypeScript Automation Framework

![Playwright Tests](https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework/actions/workflows/playwright-tests.yml/badge.svg)

A scalable, maintainable and reusable end-to-end test automation framework built using **Playwright, TypeScript and Node.js**.

This project demonstrates enterprise-style automation architecture, UI and API testing, reusable fixtures, environment management, CI/CD integration, Docker execution, advanced reporting, failure analysis and historical test analytics.

## Project Objectives

- Build a maintainable Playwright automation framework.
- Implement Page Object Model (POM).
- Use TypeScript for type-safe automation development.
- Create reusable fixtures and utilities.
- Support UI and API automation.
- Implement environment-based test execution.
- Support parallel and cross-browser execution.
- Implement API request and response schema validation.
- Integrate automated tests with CI/CD pipelines.
- Support containerized test execution using Docker.
- Generate advanced execution reports.
- Classify test failures automatically.
- Maintain historical execution analytics.
- Visualize automation metrics through interactive dashboards.

## Technology Stack

| Technology     | Purpose                        |
| -------------- | ------------------------------ |
| Playwright     | Browser automation and testing |
| TypeScript     | Type-safe programming          |
| Node.js        | JavaScript runtime             |
| npm            | Package management             |
| dotenv         | Environment configuration      |
| Zod            | Runtime schema validation      |
| AJV            | JSON Schema validation         |
| Winston        | Structured logging             |
| Git            | Version control                |
| GitHub Actions | CI/CD integration              |
| Docker         | Containerized execution        |
| Prettier       | Code formatting                |

## Application Under Test

### UI Automation

[SauceDemo](https://www.saucedemo.com/)

The framework uses SauceDemo for end-to-end UI automation.

Test coverage includes:

- Login and authentication
- Valid and invalid credentials
- Product listing and selection
- Shopping cart operations
- Product removal
- Checkout navigation
- Negative scenarios

### API Automation

[JSONPlaceholder](https://jsonplaceholder.typicode.com/)

The framework uses JSONPlaceholder as a public REST API for demonstrating API automation, contract validation and request chaining.

**Note:** JSONPlaceholder simulates write operations. POST, PUT, PATCH and DELETE requests do not permanently modify its underlying data.

## Framework Architecture

```text
enterprise-playwright-typescript-framework/
│
├── .github/
│   └── workflows/
│
├── docker/
│   └── Dockerfile
│
├── docs/
│   ├── ci-cd/
│   ├── images/
│   ├── environment-configuration.md
│   └── test-coverage-and-traceability.md
│
├── scripts/
│   ├── generate-dashboard.ts
│   ├── generate-historical-dashboard.ts
│   └── serve-dashboard.js
│
├── src/
│   ├── pages/
│   ├── components/
│   ├── fixtures/
│   ├── api/
│   ├── config/
│   ├── constants/
│   ├── utils/
│   └── reporting/
│       ├── analytics/
│       ├── dashboard/
│       │   ├── assets/
│       │   └── templates/
│       └── types/
│
├── tests/
│   ├── ui/
│   ├── api/
│   ├── integration/
│   ├── regression/
│   └── reporting/
│
├── test-data/
├── reports/
│   └── history/
│
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Architectural Components

| Component  | Responsibility                                    |
| ---------- | ------------------------------------------------- |
| Tests      | UI, API, integration and reporting test scenarios |
| Pages      | Page-specific UI interactions                     |
| Components | Reusable UI components                            |
| Fixtures   | Dependency injection and test lifecycle           |
| API        | API clients, endpoints, models and authentication |
| Config     | Environment configuration and validation          |
| Utils      | Logging, synchronization and reusable utilities   |
| Reporting  | Execution reporting and analytics                 |
| Dashboard  | Interactive execution and historical dashboards   |
| Test Data  | Externalized and validated test data              |
| Scripts    | Dashboard generation and local preview            |

## High-Level Framework Architecture

```mermaid
flowchart TD
    A[Playwright Test Runner] --> B[Custom Fixtures]
    B --> C[UI Automation]
    B --> D[API Automation]
    B --> E[Integration Tests]

    C --> F[Page Objects]
    D --> G[API Clients and Endpoints]
    E --> F
    E --> G

    F --> H[Framework Utilities]
    G --> H

    H --> I[Custom Reporter]
    I --> J[Execution Metrics]
    I --> K[Failure Analyzer]
    I --> L[Evidence Manager]
    I --> M[Historical Analytics]

    J --> N[Execution Dashboard]
    K --> N
    M --> O[Historical Dashboard]

    N --> P[Reports and Artifacts]
    O --> P
```

## Prerequisites

Install the following before setting up the project:

- Node.js 22 or a supported newer version
- npm
- Git
- Visual Studio Code
- Docker Desktop (optional)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework.git

cd enterprise-playwright-typescript-framework
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Install Playwright Browsers

```bash
npx playwright install
```

For Chromium only:

```bash
npx playwright install chromium
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
ENV=qa
BASE_URL=https://www.saucedemo.com
API_BASE_URL=https://jsonplaceholder.typicode.com
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce
LOG_LEVEL=info
```

Environment-specific URLs can also be configured using:

```env
QA_BASE_URL=https://www.saucedemo.com
STAGING_BASE_URL=https://www.saucedemo.com
PRODUCTION_BASE_URL=https://www.saucedemo.com
```

Use appropriate environment-specific values for your application.

**Important:** Never commit `.env` files, real credentials, authentication tokens or sensitive information to GitHub.

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headed Mode

```bash
npm run test:headed
```

### Run Tests in UI Mode

```bash
npm run test:ui
```

### Run Tests in Debug Mode

```bash
npm run test:debug
```

### Run Chromium Tests

```bash
npm run test:chromium
```

### Run Firefox Tests

```bash
npm run test:firefox
```

### Run WebKit Tests

```bash
npm run test:webkit
```

### Run API Tests

```bash
npm run test:api
```

### Run Integration Tests

```bash
npm run test:integration
```

### Run Stage 4 Tests

```bash
npm run test:stage4
```

### TypeScript Validation

```bash
npm run typecheck
```

### View Playwright HTML Report

```bash
npm run test:report
```

---

## Stage 1 — Framework Foundation

Stage 1 establishes the foundational architecture of the automation framework.

### Capabilities

- Playwright project initialization
- TypeScript configuration
- Dependency management
- Environment configuration
- Standardized project structure
- Cross-browser configuration
- Parallel execution configuration

---

## Stage 2 — Page Object Model and Custom Fixtures

The framework implements the Page Object Model to separate application interactions from test scenarios.

### Page Objects

| Page Object  | Responsibility                      |
| ------------ | ----------------------------------- |
| BasePage     | Common page operations              |
| LoginPage    | Login interactions and validation   |
| ProductsPage | Product listing and cart operations |
| CartPage     | Shopping cart operations            |

### Custom Fixtures

File:

`src/fixtures/testFixtures.ts`

Custom Playwright fixtures provide reusable page objects and API utilities.

### Example

```typescript
test('should add a product to cart', async ({ loginPage, productsPage, cartPage }) => {
    await loginPage.goto();

    await loginPage.login('standard_user', 'secret_sauce');

    await productsPage.addProductToCart('sauce-labs-backpack');

    await productsPage.openCart();

    await expect(cartPage.itemNames).toContainText('Sauce Labs Backpack');
});
```

### Design Principles

- Dependency injection through Playwright fixtures
- Test-scoped page objects
- Browser context isolation
- Reusable page components
- Separation of test scenarios and UI implementation
- Minimal shared base-page functionality

### UI Test Coverage

- Login page validation
- Successful login
- Invalid login
- Product listing
- Add product to cart
- Shopping cart validation
- Remove product from cart
- Checkout navigation

---

## Stage 3 — Framework Utilities and Test Data Management

Stage 3 introduces reusable utilities for configuration, test data, logging, synchronization, screenshots and API operations.

### Configuration Management

File: `src/config/ConfigManager.ts`

The ConfigManager provides centralized, typed environment configuration.

Supported environments:

- QA
- Staging
- Production

Configuration is validated using Zod.

### Test Data Management

Files:

- `src/utils/TestDataManager.ts`
- `src/utils/testDataSchemas.ts`
- `test-data/loginData.json`

Test data is maintained separately from test implementation.

Benefits:

- Reusable test data
- Runtime validation
- Type-safe test scenarios
- Data-driven execution
- Easier maintenance

### Structured Logging

File: `src/utils/Logger.ts`

The framework uses Winston for structured logging.

Supported levels:

- Error
- Warn
- Info
- Debug

Logs are written to the console and `logs/automation.log`.

Sensitive metadata fields are redacted. Credentials and tokens must never be intentionally logged.

### Wait Utilities

File: `src/utils/WaitUtils.ts`

Provides reusable condition-based synchronization:

- Wait for visibility
- Wait for hidden state
- Wait for DOM attachment
- Wait for enabled state
- Wait for URL changes
- Wait for page load states

Playwright's auto-waiting and web-first assertions remain the preferred synchronization mechanism.

### Screenshot Utilities

File: `src/utils/ScreenshotUtils.ts`

Provides:

- Named screenshot capture
- Full-page screenshots
- Test-specific artifact storage
- Screenshot attachments in Playwright reports

The utility uses Playwright's `TestInfo` to keep screenshots isolated by test.

### API Utilities

File: `src/utils/ApiUtils.ts`

The framework uses Playwright's `APIRequestContext` for reusable API operations.

Supported HTTP methods:

- GET
- POST
- PUT
- PATCH
- DELETE

API utilities handle request execution. Expected status codes and business assertions remain in the test layer.

### Data-Driven Testing

The framework supports generating independent tests from validated JSON scenarios.

Current login scenarios:

- Valid credentials
- Invalid username
- Invalid password
- Invalid username and password

Each scenario is reported and executed independently.

---

## Stage 4 — Advanced API Automation

Stage 4 extends the framework with a reusable, layered API automation architecture.

### API Architecture

| Layer                  | Responsibility                                  |
| ---------------------- | ----------------------------------------------- |
| API Client             | HTTP requests, headers, URLs and authentication |
| Authentication         | Token retrieval, caching and refresh            |
| Endpoint Classes       | Reusable Posts, Users and Comments methods      |
| Request Specifications | Standardized request configuration              |
| Type Models            | Typed request and response contracts            |
| Zod                    | Request payload validation                      |
| AJV                    | JSON response schema validation                 |
| Fixtures               | Test-scoped API dependencies                    |
| API Tests              | CRUD, negative and boundary scenarios           |
| Integration Tests      | API-to-UI workflow orchestration                |

### API Endpoints

- `GET /posts`
- `GET /posts/{id}`
- `GET /posts?userId={userId}`
- `POST /posts`
- `PUT /posts/{id}`
- `PATCH /posts/{id}`
- `DELETE /posts/{id}`
- `GET /users/{id}`
- `GET /comments?postId={postId}`

### Authentication

The framework supports environment-provided bearer tokens and a pluggable token provider.

Tokens are cached until they approach expiry. A shared in-progress refresh promise prevents parallel requests from unnecessarily requesting separate tokens.

For production projects, connect `FunctionTokenProvider` to the application's actual authentication endpoint.

### Validation Strategy

- TypeScript interfaces define request and response structures.
- Zod validates outgoing request payloads.
- AJV validates response objects against JSON Schema.
- Tests validate HTTP status codes and business data separately.

### Test Coverage

| Test File                   | Coverage                               |
| --------------------------- | -------------------------------------- |
| `posts.crud.spec.ts`        | CRUD operations                        |
| `posts.chaining.spec.ts`    | User → Posts → Comments                |
| `posts.negative.spec.ts`    | Missing resources and invalid payloads |
| `posts.boundary.spec.ts`    | Boundary and out-of-range IDs          |
| `schema-validation.spec.ts` | Valid and invalid response contracts   |
| `api-to-ui.spec.ts`         | API preconditions and UI workflows     |

### Run Stage 4 Tests

```bash
npm run typecheck
npm run test:api
npm run test:integration
npm run test:stage4
```

### Integration Limitation

The API-to-UI test demonstrates orchestration between two demo applications.

For real end-to-end integration testing, connect both layers to the same application backend.

---

## Stage 5 — CI/CD, Cross-Browser Execution and Docker

Stage 5 makes the framework suitable for continuous integration and containerized execution.

### CI/CD Architecture

GitHub Actions automates:

- TypeScript validation
- API automation
- Cross-browser UI testing
- API-to-UI integration testing
- Scheduled regression execution
- Test report and failure artifact uploads

### GitHub Actions Workflows

| Workflow                   | Purpose                                 |
| -------------------------- | --------------------------------------- |
| `playwright-tests.yml`     | Push, pull request and manual execution |
| `scheduled-regression.yml` | Scheduled regression execution          |

The main pipeline separates API, UI and integration tests into independent jobs.

UI tests use a browser matrix for Chromium, Firefox and WebKit.

### Cross-Browser Execution

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Reports and Artifacts

- Playwright HTML reports
- JUnit XML reports
- Failure screenshots
- Videos retained on failure
- Playwright traces retained on failure

### Docker Support

Build the Docker image:

```bash
docker compose build
```

Run all tests:

```bash
docker compose run --rm playwright-tests
```

Run API tests:

```bash
docker compose run --rm playwright-tests npm run test:api
```

Run UI tests:

```bash
docker compose run --rm playwright-tests npm run test:ui:all
```

### Environment Management

The framework supports QA, staging and production environments.

Environment-specific URLs and credentials are supplied through environment variables and GitHub Actions secrets.

Production execution should be restricted to approved, non-destructive smoke tests.

## Environment-Specific Execution

The framework supports QA, Staging and Production
environments with centralized configuration management.

### Environment Matrix

| Feature             | QA  | Staging | Production |
| ------------------- | --- | ------- | ---------- |
| UI Testing          | Yes | Yes     | Read-only  |
| API Testing         | Yes | Yes     | Read-only  |
| Integration Testing | Yes | Yes     | Read-only  |
| Write Operations    | Yes | Yes     | No         |
| Approval Required   | No  | No      | Yes        |

### Execution Commands

    npm run test:qa
    npm run test:staging

### Production Safety

Production execution is protected through:

- Explicit authorization
- Read-only test filtering
- API write-operation guards
- GitHub Environment approval
- Branch restrictions

### Configuration Documentation

See [Environment Configuration](docs/environment-configuration.md)
for setup and execution instructions.

### Test Coverage and Traceability

See [Test Coverage and Traceability](docs/test-coverage-and-traceability.md)
for the automated test inventory, test objective mapping, annotation conventions
and execution classification.

### CI/CD Engineering Practices

- Reproducible dependency installation using `npm ci`
- Secure credential management
- TypeScript validation before execution
- Independent API, UI and integration jobs
- Cross-browser matrix execution
- Artifact uploads after failed executions
- Docker-based runtime consistency
- Scheduled regression testing

---

## Stage 6 — Advanced Reporting and Analytics

Stage 6 introduces a custom reporting architecture that extends Playwright's built-in reporting capabilities.

The reporting layer provides execution metrics, failure classification, test evidence management, interactive dashboards and historical execution analytics.

### 6.1 Custom Reporting Architecture

The custom reporter integrates with Playwright's reporter lifecycle to collect execution information.

Reporting responsibilities include:

- Test execution results
- Execution duration
- Test status
- Failure details
- Execution summaries
- Test evidence references
- Structured report generation

### 6.2 Execution Metrics and Analytics

The framework calculates execution-level metrics to provide visibility into automation results.

Metrics include:

- Total tests
- Passed tests
- Failed tests
- Skipped tests
- Flaky tests
- Pass percentage
- Execution duration

These metrics support execution analysis and reporting.

### 6.3 Intelligent Failure Analyzer

The failure analyzer categorizes test failures using error information and classification rules.

Failure categories include:

- Assertion failures
- Timeout failures
- Locator failures
- Navigation failures
- Network-related failures
- Unclassified failures

Classification helps identify recurring failure patterns and supports faster investigation.

### 6.4 Test Evidence Management

The evidence management layer organizes diagnostic information associated with test executions.

Evidence includes:

- Screenshots
- Trace files
- Videos
- Error details
- Test-specific artifact references

Evidence is associated with the corresponding test execution for easier failure investigation.

### 6.5 Interactive Reporting Dashboard

The framework generates a standalone HTML dashboard using structured execution data.

Dashboard capabilities include:

- Execution summary
- Test status visualization
- Execution metrics
- Failure analysis
- Interactive charts
- Test execution details

The dashboard is generated using a dedicated data builder and dashboard generator.

### Dashboard Preview

Dashboard screenshots will be maintained in `docs/images/`.

### 6.6 Historical Execution Analytics

The framework maintains historical execution records to analyze automation performance across multiple test runs.

Historical analytics include:

- Pass-rate trends
- Failure trends
- Flaky-test trends
- Execution duration trends

Each execution record is stored separately, with an execution history index used for trend analysis.

### Historical Analytics Architecture

```mermaid
flowchart TD
    A[Playwright Execution] --> B[Custom Reporter]
    B --> C[Execution Report]
    C --> D[Historical Analytics]
    D --> E[Individual Run Records]
    D --> F[Execution History Index]
    F --> G[Historical Dashboard Builder]
    G --> H[Historical HTML Dashboard]
```

### Reporting Architecture

```mermaid
flowchart TD
    A[Playwright Test Runner] --> B[Custom Reporter]

    B --> C[Execution Metrics]
    B --> D[Failure Analyzer]
    B --> E[Evidence Manager]
    B --> F[Historical Analytics]

    C --> G[Dashboard Data Builder]
    D --> G
    E --> G

    G --> H[Execution Dashboard]

    F --> I[Historical Dashboard Builder]
    I --> J[Historical Dashboard]

    H --> K[HTML Reports]
    J --> K
```

### Historical Data Storage

```text
reports/
├── html/
│   ├── index.html
│   ├── dashboard-data.json
│   └── assets/
│
└── history/
    ├── execution-history.json
    ├── runs/
    │   └── execution-records.json
    └── html/
        ├── index.html
        ├── historical-dashboard-data.json
        └── assets/
```

Individual historical records are generated per execution.

Historical data is intended for local analytics and controlled CI aggregation. Concurrent CI jobs should not independently update the same history index.

---

## Reporting Commands

### Generate Execution Dashboard

```bash
npm run dashboard:generate
```

### Generate Historical Dashboard

```bash
npm run dashboard:historical
```

### Serve Execution Dashboard Locally

```bash
npm run dashboard:serve
```

Open the local dashboard at:

`http://localhost:4173`

### Run Reporter Tests

```bash
npm run test:reporter
```

### Run Historical Analytics Tests

```bash
npm run test:historical
```

### Run Historical Analytics Integration Tests

```bash
npm run test:historical:integration
```

### Validate TypeScript

```bash
npm run typecheck
```

### Reporting Workflow

```text
Execute Tests
     |
     v
Custom Reporter
     |
     v
Generate Execution Metrics
     |
     v
Classify Failures
     |
     v
Collect Test Evidence
     |
     v
Record Historical Execution
     |
     v
Generate Dashboards
     |
     v
Review Reports
```

## Dashboard Screenshots

### Execution Dashboard

The execution dashboard provides a visual overview of test execution results, automation metrics and failure analysis.

![Execution Dashboard](docs/images/execution-dashboard.png)

### Historical Analytics Dashboard

The historical dashboard visualizes execution trends across multiple test runs.

![Historical Analytics Dashboard](docs/images/historical-dashboard.png)

### Failure Analysis

The failure analyzer classifies test failures to support
faster investigation and root-cause analysis.

![Failure Analysis](docs/images/failure-analysis.png)

---

---

## Stage 7 — CI/CD and DevOps Integration

### Implementation Overview

Stage 7 enhances the framework with automated CI/CD execution,
cross-browser testing, reporting, historical analytics, and
public dashboard deployment.

### Implemented Capabilities

- GitHub Actions CI/CD integration
- Environment-based test execution
- API automation execution
- Cross-browser UI automation
- Integration test execution
- Automated reporting and failure analysis
- Diagnostic evidence management
- Historical execution analytics
- Public metrics sanitization
- Automated GitHub Pages dashboard deployment

### Reporting Architecture

The framework maintains two reporting layers:

- **Local reporting:** Detailed execution results and diagnostic evidence.
- **Public reporting:** Sanitized aggregate execution metrics.

### Dashboard Architecture

The automated dashboard pipeline supports:

- Current execution dashboards
- Historical execution dashboards
- Cross-browser execution statistics
- Pass-rate trends
- Failure trends
- Execution duration trends
- Historical record deduplication
- Historical data retention

### Documentation

| Document                                                   | Description                                                |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| [Reporting Architecture](docs/reporting-architecture.md)   | Reporting components, design principles, and data flow     |
| [Dashboard Deployment](docs/ci-cd/dashboard-deployment.md) | Deployment workflow, historical management, and validation |

### CI/CD Workflow

```mermaid
flowchart LR
    A[Git Push] --> B[GitHub Actions]
    B --> C[Automated Tests]
    C --> D[Sanitized Metrics]
    D --> E[Dashboard Deployment]
    E --> F[Historical Analytics]
    F --> G[GitHub Pages]
```

### Stage 7 Status

Implementation completed. Final validation and repository publication are pending.

## Framework Engineering Principles

- Single responsibility
- Separation of concerns
- Dependency injection
- Type safety
- Test isolation
- Runtime data validation
- Reusable abstractions
- Secure configuration management
- Structured logging
- Reliable test synchronization
- Maintainable architecture
- Scalable reporting
- Diagnostic evidence management

## Current Framework Capabilities

- [x] Project initialization
- [x] TypeScript configuration
- [x] Playwright configuration
- [x] Environment configuration
- [x] Page Object Model
- [x] Custom Playwright fixtures
- [x] Reusable UI components
- [x] Data-driven testing
- [x] Structured logging
- [x] Screenshot utilities
- [x] Wait utilities
- [x] API automation framework
- [x] API authentication
- [x] Request and response validation
- [x] JSON Schema validation
- [x] API-to-UI integration
- [x] Cross-browser execution
- [x] Parallel execution
- [x] GitHub Actions integration
- [x] Scheduled regression execution
- [x] Docker integration
- [x] Custom reporting architecture
- [x] Execution metrics and analytics
- [x] Intelligent failure classification
- [x] Test evidence management
- [x] Interactive execution dashboard
- [x] Historical execution analytics
- [x] Historical analytics dashboard
- [x] Reporting unit and integration tests

## Development Roadmap

| Stage   | Description                           | Status    |
| ------- | ------------------------------------- | --------- |
| Stage 1 | Framework Foundation                  | Completed |
| Stage 2 | Page Object Model and Fixtures        | Completed |
| Stage 3 | Utilities and Test Data Management    | Completed |
| Stage 4 | Advanced API Automation               | Completed |
| Stage 5 | CI/CD, Cross-Browser and Docker       | Completed |
| Stage 6 | Advanced Reporting and Analytics      | Completed |
| Stage 7 | Advanced CI/CD and DevOps Integration | Planned   |
| Stage 8 | Further Framework Enhancements        | Planned   |

### Planned Enhancements

- Advanced GitHub Actions workflow architecture
- Environment-based CI execution
- Advanced parallel execution and sharding
- CI artifact publishing
- Persistent historical analytics aggregation
- Enhanced CI/CD integration testing
- Additional code quality checks
- Database validation

## Security and Configuration Practices

- Never commit `.env` files.
- Never commit real credentials or tokens.
- Use GitHub Actions secrets for sensitive values.
- Keep environment-specific configuration externalized.
- Review generated reports and evidence for sensitive information before publishing.
- Restrict destructive tests to approved test environments.

## Author

Developed as a Senior SDET portfolio project to demonstrate practical expertise in Playwright, TypeScript, test automation architecture, API testing, CI/CD, reporting and quality engineering.
