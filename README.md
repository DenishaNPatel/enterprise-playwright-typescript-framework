# Enterprise Playwright TypeScript Automation Framework

[![Playwright Tests](https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework/actions/workflows/playwright-tests.yml/badge.svg)](https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework/actions/workflows/playwright-tests.yml)

A scalable, maintainable and reusable end-to-end test automation framework built using **Playwright, TypeScript and Node.js**.

This project demonstrates enterprise-style automation architecture, UI, API and database testing, reusable fixtures, environment management, CI/CD integration, Docker execution, advanced reporting, failure analysis, historical test analytics and automated framework quality gates.

Designed as a **Senior SDET portfolio project**, the framework emphasizes maintainability, scalability, type safety, test isolation and continuous quality validation.

---

## Project Objectives

- Build a maintainable Playwright automation framework.
- Implement Page Object Model (POM).
- Use TypeScript for type-safe automation development.
- Create reusable fixtures and utilities.
- Support UI, API and database automation.
- Implement environment-based test execution.
- Support parallel and cross-browser execution.
- Implement API request and response schema validation.
- Validate API-to-Database and UI-to-Database workflows.
- Implement advanced test data management.
- Integrate automated tests with CI/CD pipelines.
- Support containerized test execution using Docker.
- Generate advanced execution reports.
- Classify test failures automatically.
- Maintain historical execution analytics.
- Visualize automation metrics through interactive dashboards.
- Implement automated framework health and quality checks.

---

## Technology Stack

| Technology     | Purpose                             |
| -------------- | ----------------------------------- |
| Playwright     | Browser automation and API testing  |
| TypeScript     | Type-safe programming               |
| Node.js        | JavaScript runtime                  |
| npm            | Package management                  |
| SQLite         | Database integration and validation |
| better-sqlite3 | SQLite database connectivity        |
| dotenv         | Environment configuration           |
| Zod            | Runtime schema validation           |
| AJV            | JSON Schema validation              |
| Winston        | Structured logging                  |
| Chart.js       | Interactive dashboard visualization |
| Git            | Version control                     |
| GitHub Actions | CI/CD integration                   |
| GitHub Pages   | Public dashboard deployment         |
| Docker         | Containerized execution             |
| ESLint         | Static code analysis                |
| Prettier       | Code formatting                     |

---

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

### Database Automation

The framework uses a local SQLite database to demonstrate persistent data validation and integrated testing.

Test coverage includes:

- Database connectivity
- Parameterized SQL queries
- CRUD operations
- Transaction management
- Database assertion utilities
- API-to-Database validation
- UI-to-Database validation
- Database isolation
- Concurrent database execution
- Automated database cleanup

Local API and UI applications provide controlled integration scenarios using synthetic test data.

---

## Framework Architecture

### Project Structure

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
│   ├── database/
│   ├── images/
│   ├── environment-configuration.md
│   ├── test-coverage-and-traceability.md
│   ├── reporting-architecture.md
│   ├── data-driven-testing.md
│   ├── advanced-test-data-management.md
│   ├── parallel-execution-isolation.md
│   ├── framework-quality-gates.md
│   ├── framework-architecture.md
│   ├── framework-capabilities.md
│   └── portfolio-showcase.md
│
├── scripts/
│   ├── quality/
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
│   ├── database/
│   ├── execution/
│   ├── quality/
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
│   ├── reporting/
│   ├── database/
│   ├── data-driven/
│   ├── data-management/
│   ├── execution/
│   └── quality/
│
├── test-data/
│   ├── api/
│   ├── database/
│   └── environments/
│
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

### Architectural Components

| Component  | Responsibility                                         |
| ---------- | ------------------------------------------------------ |
| Tests      | UI, API, database, integration and reporting scenarios |
| Pages      | Page-specific UI interactions                          |
| Components | Reusable UI components                                 |
| Fixtures   | Dependency injection and test lifecycle                |
| API        | API clients, endpoints, models and authentication      |
| Config     | Environment configuration and validation               |
| Database   | Database connections, queries and validation           |
| Execution  | Parallel execution and resource isolation              |
| Quality    | Framework health and architecture validation           |
| Utils      | Logging, synchronization and reusable utilities        |
| Reporting  | Execution reporting and analytics                      |
| Dashboard  | Interactive execution and historical dashboards        |
| Test Data  | Externalized and validated test data                   |
| Scripts    | Dashboard generation and quality validation            |

### High-Level Framework Architecture

```mermaid
flowchart TD
    A[Playwright Test Runner] --> B[Custom Fixtures]

    B --> C[UI Automation]
    B --> D[API Automation]
    B --> E[Integration Tests]
    B --> DB[Database Validation]
    B --> TD[Test Data Management]
    B --> EX[Execution Isolation]

    C --> F[Page Objects]
    D --> G[API Clients and Endpoints]
    E --> F
    E --> G
    E --> DB

    F --> H[Framework Utilities]
    G --> H
    DB --> H
    TD --> H
    EX --> H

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

    A --> Q[Quality Gates]
    Q --> R[GitHub Actions]
```

### Design Patterns

- Page Object Model
- Dependency Injection
- Factory Pattern
- Client Pattern
- Strategy-based token provider
- Fixture-based lifecycle management
- Modular validation architecture

---

## Prerequisites

Install the following before setting up the project:

- Node.js 22 or a supported newer version
- npm
- Git
- Visual Studio Code
- Docker Desktop (optional)

---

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

Create a `.env` file in the project root using `.env.example` as a reference.

```env
ENV=qa
BASE_URL=https://www.saucedemo.com
API_BASE_URL=https://jsonplaceholder.typicode.com
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce
LOG_LEVEL=info

ALLOW_PRODUCTION_TESTS=false

DATABASE_ENABLED=true
DATABASE_TYPE=sqlite
DATABASE_PATH=./test-results/database
DATABASE_TIMEOUT=5000
DATABASE_FOREIGN_KEYS=true
```

Environment-specific URLs can also be configured using:

```env
QA_BASE_URL=https://www.saucedemo.com
STAGING_BASE_URL=https://www.saucedemo.com
PRODUCTION_BASE_URL=https://www.saucedemo.com
```

Use appropriate environment-specific values for your application.

The credentials shown above are public demonstration credentials for SauceDemo.

**Important:** Never commit `.env` files, real credentials, authentication tokens or sensitive information to GitHub.

---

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

### Run Database Tests

```bash
npm run test:database
```

### Run Data-Driven Tests

```bash
npm run test:data-driven
```

### Run Advanced Test Data Management Tests

```bash
npm run test:data-management
```

### Run Parallel Isolation Tests

```bash
npm run test:parallel
```

### Run Parallel Stress Tests

```bash
npm run test:parallel:stress
```

### Run Cross-Browser Isolation Tests

```bash
npm run test:parallel:cross-browser
```

### Run Framework Quality Tests

```bash
npm run test:quality
```

### Run Stage 4 Tests

```bash
npm run test:stage4
```

### TypeScript Validation

```bash
npm run typecheck
```

### ESLint Validation

```bash
npm run lint
```

### Formatting Validation

```bash
npm run format:check
```

### Framework Health Check

```bash
npm run quality:health
```

### Consolidated Quality Gate

```bash
npm run quality:gate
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

| Page Object       | Responsibility                        |
| ----------------- | ------------------------------------- |
| BasePage          | Common page operations                |
| LoginPage         | Login interactions and validation     |
| ProductsPage      | Product listing and cart operations   |
| CartPage          | Shopping cart operations              |
| DatabaseUsersPage | Local database-backed user management |

### Custom Fixtures

File:

`src/fixtures/testFixtures.ts`

Custom Playwright fixtures provide reusable page objects, API utilities, database connections, test data management and execution isolation.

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

File:

`src/config/ConfigManager.ts`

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

File:

`src/utils/Logger.ts`

The framework uses Winston for structured logging.

Supported levels:

- Error
- Warn
- Info
- Debug

Logs are written to the console and `logs/automation.log`.

Sensitive metadata fields are redacted. Credentials and tokens must never be intentionally logged.

### Wait Utilities

File:

`src/utils/WaitUtils.ts`

Provides reusable condition-based synchronization:

- Wait for visibility
- Wait for hidden state
- Wait for DOM attachment
- Wait for enabled state
- Wait for URL changes
- Wait for page load states

Playwright's auto-waiting and web-first assertions remain the preferred synchronization mechanism.

### Screenshot Utilities

File:

`src/utils/ScreenshotUtils.ts`

Provides:

- Named screenshot capture
- Full-page screenshots
- Test-specific artifact storage
- Screenshot attachments in Playwright reports

The utility uses Playwright's `TestInfo` to keep screenshots isolated by test.

### API Utilities

File:

`src/utils/ApiUtils.ts`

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
| `framework-quality.yml`    | Framework quality validation            |
| `deploy-dashboard.yml`     | Public dashboard deployment             |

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

## Docker and Containerization

The framework supports Docker-based execution and automated container image publishing.

**Capabilities:**

- Custom Playwright Docker image using Node.js 22.
- Chromium, Firefox, and WebKit browser support.
- Docker Compose integration.
- GitHub Actions container execution.
- Automated publishing to GitHub Container Registry.
- Semantic versioning and immutable commit SHA tags.
- Buildx layer caching.
- Test-gated Docker publishing.
- Independent published-image validation.

**Documentation:** [Docker Release Strategy](docs/docker.md)

### Environment Management

The framework supports QA, staging and production environments.

Environment-specific URLs and credentials are supplied through environment variables and GitHub Actions secrets.

Production execution should be restricted to approved, non-destructive smoke tests.

---

## Environment-Specific Execution

The framework supports QA, Staging and Production environments with centralized configuration management.

### Environment Matrix

| Feature             | QA  | Staging | Production |
| ------------------- | --- | ------- | ---------- |
| UI Testing          | Yes | Yes     | Read-only  |
| API Testing         | Yes | Yes     | Read-only  |
| Integration Testing | Yes | Yes     | Read-only  |
| Write Operations    | Yes | Yes     | No         |
| Approval Required   | No  | No      | Yes        |

### Execution Commands

```bash
npm run test:qa
npm run test:staging
```

### Production Safety

Production execution is protected through:

- Explicit authorization
- Read-only test filtering
- API write-operation guards
- Database seed mutation safeguards
- GitHub Environment approval
- Branch restrictions

### Configuration Documentation

See [Environment Configuration](docs/environment-configuration.md) for setup and execution instructions.

### Test Coverage and Traceability

See [Test Coverage and Traceability](docs/test-coverage-and-traceability.md) for the automated test inventory, test objective mapping, annotation conventions and execution classification.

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

---

## Dashboard Screenshots

### Execution Dashboard

The execution dashboard provides a visual overview of test execution results, automation metrics and failure analysis.

![Execution Dashboard](docs/images/execution-dashboard.png)

### Historical Analytics Dashboard

The historical dashboard visualizes execution trends across multiple test runs.

![Historical Analytics Dashboard](docs/images/historical-dashboard.png)

### Failure Analysis

The failure analyzer classifies test failures to support faster investigation and root-cause analysis.

![Failure Analysis](docs/images/failure-analysis.png)

### Public Dashboard

[View Live Automation Dashboard](https://denishanpatel.github.io/enterprise-playwright-typescript-framework/)

The public dashboard displays sanitized aggregate execution metrics without exposing sensitive test data or diagnostic evidence.

---

## Stage 7 — CI/CD and DevOps Integration

### Implementation Overview

Stage 7 enhances the framework with automated execution, cross-browser testing, reporting, historical analytics and public dashboard deployment.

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

| Document                                                   | Description                                               |
| ---------------------------------------------------------- | --------------------------------------------------------- |
| [Reporting Architecture](docs/reporting-architecture.md)   | Reporting components, design principles and data flow     |
| [Dashboard Deployment](docs/ci-cd/dashboard-deployment.md) | Deployment workflow, historical management and validation |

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

Completed.

---

## Stage 8 — Database Integration, Test Data Engineering and Framework Quality

Stage 8 extends the framework with database automation, advanced test data management, parallel resource isolation and automated quality engineering.

This stage demonstrates enterprise-oriented integration testing and framework maintainability.

### 8.1 Database Integration and Configuration

The framework integrates SQLite for controlled and reproducible database testing.

Capabilities:

- SQLite database connectivity
- Centralized database configuration
- Environment-based database settings
- Configurable database timeout
- Foreign key enforcement
- Database connection lifecycle management
- Test-specific database files

Database configuration is maintained separately from the main application configuration.

### 8.2 Database Connection and Query Utilities

The database layer provides reusable query execution and connection management.

| Component             | Responsibility                                   |
| --------------------- | ------------------------------------------------ |
| DatabaseConfigManager | Database configuration validation                |
| DatabaseConnection    | Database connection creation                     |
| SQLiteClient          | SQLite query execution and connection management |
| QueryExecutor         | Reusable database query operations               |
| TransactionManager    | Transaction execution and rollback               |
| DatabaseValidator     | Database assertion utilities                     |

Capabilities:

- Parameterized SQL queries
- Single-record retrieval
- Multiple-record retrieval
- Insert, update and delete operations
- Transaction management
- Database connection cleanup
- Table existence validation

### 8.3 Database Validation Framework

The database validation layer supports reusable assertions for database state.

Test coverage includes:

- Record existence
- Record count validation
- Data integrity
- CRUD operations
- Unique constraints
- Transaction rollback
- Parameterized query handling
- Invalid data scenarios

### 8.4 API-to-Database Validation

The framework demonstrates integrated API and database testing using a local database-backed API.

The API provides controlled CRUD operations against SQLite.

Validation workflow:

```mermaid
flowchart LR
    A[API Test] --> B[Local REST API]
    B --> C[SQLite Database]
    C --> D[Database Validator]
    D --> E[Assert Persisted Data]
```

Test coverage includes:

- API record creation
- Database persistence validation
- API record updates
- Database update verification
- API record deletion
- Database deletion verification
- Invalid request payloads
- Duplicate record handling
- Missing resource validation

### 8.5 UI-to-Database Validation

The framework includes a local database-backed UI application for end-to-end integration testing.

The UI interacts with the local API, which persists data in SQLite.

```mermaid
flowchart LR
    A[Playwright UI Test] --> B[User Interface]
    B --> C[Local REST API]
    C --> D[SQLite Database]
    D --> E[Database Assertions]
```

Test coverage includes:

- Create user through UI
- Validate database persistence
- Update user through UI
- Validate updated database records
- Delete user through UI
- Validate record removal
- Invalid input handling
- Data persistence after page refresh

### 8.6 Data-Driven Testing Enhancements

The framework supports externalized JSON and CSV datasets with runtime validation.

Capabilities:

- JSON dataset loading
- CSV dataset loading
- Quoted CSV field handling
- Zod schema validation
- Generic test data providers
- Filtering and grouping
- Boundary test scenarios
- API payload-driven testing
- Database data-driven testing

Key components:

- `src/utils/TestDataManager.ts`
- `src/utils/TestDataProvider.ts`
- `src/utils/testDataSchemas.ts`

### 8.7 Advanced Test Data Management

The framework introduces reusable synthetic data generation, seed data management and automated cleanup.

| Component                  | Responsibility                               |
| -------------------------- | -------------------------------------------- |
| UniqueDataGenerator        | Unique synthetic identifiers and emails      |
| TestDataFactory            | Reusable test user and product generation    |
| TestDataLifecycleManager   | Automated cleanup registration and execution |
| SeedDataManager            | Controlled database seed operations          |
| EnvironmentTestDataManager | Environment-specific test data loading       |

Capabilities:

- Unique synthetic test data
- Factory-based test data creation
- Customizable data overrides
- Batch data generation
- Database seed records
- Environment-specific datasets
- Reverse-order cleanup
- Cleanup failure reporting
- Production mutation safeguards

### 8.8 Parallel Execution and Isolation

The framework supports parallel-safe execution through unique execution contexts and isolated resource directories.

Each test execution receives a unique execution identifier.

Execution context includes:

- Run identifier
- Browser project
- Worker index
- Parallel index
- Test identifier
- Retry attempt
- Unique execution identifier

Architecture:

```mermaid
flowchart TD
    A[Playwright Test] --> B[Execution Context]
    B --> C[Resource Isolation Manager]
    C --> D[Unique Resource Directory]
    D --> E[SQLite Database]
    E --> F[Test Execution]
    F --> G[Database Connection Close]
    G --> H[Resource Cleanup]
```

Capabilities:

- Unique execution identifiers
- Test-level resource isolation
- Worker-aware execution
- Retry isolation
- Independent SQLite databases
- Automatic resource cleanup
- Parallel database stress testing
- Cross-browser isolation validation

### Parallel Stress Testing

The stress suite executes 20 independent database scenarios with 10 records per scenario.

Repeated stress execution helps detect resource isolation and concurrency regressions.

```bash
npm run test:parallel:stress
```

The configured stress command executes the 20 scenarios three times using four workers.

### 8.9 Framework Validation and Quality Gates

The framework includes automated health checks and quality gates to validate framework integrity.

| Component             | Responsibility                     |
| --------------------- | ---------------------------------- |
| FrameworkHealthCheck  | Required files and directories     |
| ArchitectureValidator | Module exports and test structure  |
| DependencyValidator   | Required dependency declarations   |
| QualityGate           | Validation execution and reporting |

Quality checks include:

- Required framework files
- Required framework directories
- Module export validation
- Test directory architecture
- Required dependency validation
- Package lock file validation
- TypeScript validation
- ESLint validation
- Prettier validation
- Framework self-testing

### Quality Gate Architecture

```mermaid
flowchart TD
    A[GitHub Push or Pull Request] --> B[Framework Health Check]
    B --> C[Architecture Validation]
    C --> D[Dependency Validation]
    D --> E[TypeScript Validation]
    E --> F[ESLint Validation]
    F --> G[Formatting Validation]
    G --> H[Framework Self-Tests]
    H --> I[Quality Report]
```

### Quality Report

The framework generates a structured JSON quality report at:

```text
test-results/quality/framework-health.json
```

The report contains:

- Generation timestamp
- Overall quality status
- Individual check results
- Validation duration
- Passed and failed check counts
- Failure details

### Quality Gate Commands

```bash
npm run quality:health
npm run test:quality
npm run quality:gate
```

The consolidated quality gate returns a non-zero exit code when a validation fails.

### 8.10 Documentation and Portfolio Enhancement

Stage 8.10 consolidates the framework's technical documentation and portfolio presentation.

Capabilities:

- Enterprise framework architecture documentation
- Framework capabilities documentation
- Senior SDET portfolio showcase
- Database architecture documentation
- Test data management documentation
- Parallel execution documentation
- Quality gate documentation
- Consolidated regression validation

### Stage 8 Status

Completed.

---

## Stage 8 Execution Commands

| Command                               | Purpose                            |
| ------------------------------------- | ---------------------------------- |
| `npm run test:database`               | Database integration validation    |
| `npm run test:database:headed`        | Headed database integration tests  |
| `npm run test:database:debug`         | Debug database integration tests   |
| `npm run test:data-driven`            | JSON and CSV data-driven testing   |
| `npm run test:data-management`        | Advanced test data lifecycle       |
| `npm run test:parallel`               | Parallel execution isolation       |
| `npm run test:parallel:stress`        | Repeated parallel stress testing   |
| `npm run test:parallel:cross-browser` | Cross-browser isolation validation |
| `npm run test:quality`                | Framework quality self-tests       |
| `npm run quality:health`              | Framework health report            |
| `npm run quality:gate`                | Consolidated quality gate          |
| `npm run typecheck`                   | TypeScript validation              |
| `npm run lint`                        | ESLint validation                  |
| `npm run format:check`                | Prettier validation                |

---

## Framework Documentation

### Architecture and Capabilities

| Document                                                                 | Description                                        |
| ------------------------------------------------------------------------ | -------------------------------------------------- |
| [Framework Architecture](docs/framework-architecture.md)                 | Framework layers, design patterns and architecture |
| [Framework Capabilities](docs/framework-capabilities.md)                 | Complete automation capability inventory           |
| [Portfolio Showcase](docs/portfolio-showcase.md)                         | Senior SDET engineering demonstrations             |
| [Environment Configuration](docs/environment-configuration.md)           | Environment setup and execution                    |
| [Test Coverage and Traceability](docs/test-coverage-and-traceability.md) | Test inventory and objective mapping               |

### Database and Integration Testing

| Document                                                                      | Description                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------- |
| [SQLite Database Architecture](docs/database/sqlite-database-architecture.md) | Database connectivity and validation architecture |
| [API-to-Database Validation](docs/database/api-to-database-validation.md)     | API and database integration                      |
| [UI-to-Database Validation](docs/database/ui-to-database-validation.md)       | UI and database integration                       |

### Test Data and Execution

| Document                                                                 | Description                               |
| ------------------------------------------------------------------------ | ----------------------------------------- |
| [Data-Driven Testing](docs/data-driven-testing.md)                       | JSON and CSV data-driven architecture     |
| [Advanced Test Data Management](docs/advanced-test-data-management.md)   | Factories, seed data and cleanup          |
| [Parallel Execution and Isolation](docs/parallel-execution-isolation.md) | Execution contexts and resource isolation |

### Reporting and Quality Engineering

| Document                                                   | Description                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| [Reporting Architecture](docs/reporting-architecture.md)   | Custom reporting and analytics                                    |
| [Dashboard Deployment](docs/ci-cd/dashboard-deployment.md) | GitHub Pages dashboard deployment                                 |
| [Framework Quality Gates](docs/framework-quality-gates.md) | Health checks and automated quality validation                    |
| [Security Engineering and DevSecOps](docs/security.md)     | Dependency scanning, CodeQL, Trivy, SBOM and CI/CD security gates |

---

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
- Parallel-safe resource allocation
- Automated resource cleanup
- Continuous quality validation

---

## Current Framework Capabilities

### Framework Foundation

- [x] Project initialization
- [x] TypeScript configuration
- [x] Playwright configuration
- [x] Environment configuration
- [x] Page Object Model
- [x] Custom Playwright fixtures
- [x] Reusable UI components
- [x] Structured logging
- [x] Screenshot utilities
- [x] Wait utilities

### API Automation

- [x] API automation framework
- [x] API authentication
- [x] Request and response validation
- [x] JSON Schema validation
- [x] API request chaining
- [x] Negative and boundary testing
- [x] API-to-UI integration

### CI/CD and DevOps

- [x] Cross-browser execution
- [x] Parallel execution
- [x] GitHub Actions integration
- [x] Scheduled regression execution
- [x] Docker integration
- [x] Environment-based execution
- [x] GitHub Pages dashboard deployment

### Reporting and Analytics

- [x] Custom reporting architecture
- [x] Execution metrics and analytics
- [x] Intelligent failure classification
- [x] Test evidence management
- [x] Interactive execution dashboard
- [x] Historical execution analytics
- [x] Historical analytics dashboard
- [x] Reporting unit and integration tests
- [x] Public dashboard data sanitization

### Database and Integration Testing

- [x] SQLite database integration
- [x] Database configuration management
- [x] Parameterized database queries
- [x] Transaction management
- [x] Database validation utilities
- [x] API-to-Database validation
- [x] UI-to-Database validation
- [x] Database integration tests

### Test Data Engineering

- [x] JSON data-driven testing
- [x] CSV data-driven testing
- [x] Runtime schema validation
- [x] Generic test data providers
- [x] Unique synthetic data generation
- [x] Test data factories
- [x] Seed data management
- [x] Environment-specific test data
- [x] Automated cleanup lifecycle
- [x] Production mutation safeguards

### Parallel Execution and Isolation

- [x] Unique execution identifiers
- [x] Worker-aware execution contexts
- [x] Retry isolation
- [x] Test-specific resource directories
- [x] Independent SQLite databases
- [x] Automated resource cleanup
- [x] Parallel stress testing
- [x] Cross-browser isolation testing

### Framework Quality Engineering

- [x] Framework health checks
- [x] Architecture validation
- [x] Dependency validation
- [x] Framework self-testing
- [x] Automated quality gates
- [x] Structured quality reporting
- [x] GitHub Actions quality workflow
- [x] TypeScript static validation
- [x] ESLint validation
- [x] Prettier validation
- [x] Architecture documentation
- [x] Portfolio showcase documentation

### Security Engineering and DevSecOps

- [x] npm dependency vulnerability scanning
- [x] Pull request dependency review
- [x] CodeQL static application security testing
- [x] Docker vulnerability scanning workflow
- [x] CycloneDX SBOM generation
- [x] GitHub branch protection and required checks
- [x] Controlled Docker image publishing

---

## Development Roadmap

| Stage   | Description                                 | Status    |
| ------- | ------------------------------------------- | --------- |
| Stage 1 | Framework Foundation                        | Completed |
| Stage 2 | Page Object Model and Fixtures              | Completed |
| Stage 3 | Utilities and Test Data Management          | Completed |
| Stage 4 | Advanced API Automation                     | Completed |
| Stage 5 | CI/CD, Cross-Browser and Docker             | Completed |
| Stage 6 | Advanced Reporting and Analytics            | Completed |
| Stage 7 | Advanced CI/CD and DevOps Integration       | Completed |
| Stage 8 | Database, Test Data and Quality Engineering | Completed |

### Stage 8 Breakdown

| Stage | Description                             | Status    |
| ----- | --------------------------------------- | --------- |
| 8.1   | Database Integration and Configuration  | Completed |
| 8.2   | Database Connection and Query Utilities | Completed |
| 8.3   | Database Validation Framework           | Completed |
| 8.4   | API-to-Database Validation              | Completed |
| 8.5   | UI-to-Database Validation               | Completed |
| 8.6   | Data-Driven Testing Enhancements        | Completed |
| 8.7   | Advanced Test Data Management           | Completed |
| 8.8   | Parallel Execution and Isolation        | Completed |
| 8.9   | Framework Validation and Quality Checks | Completed |
| 8.10  | Documentation and Portfolio Enhancement | Completed |

---

## Senior SDET Portfolio Showcase

This project demonstrates practical engineering capabilities expected from a Senior SDET.

| Engineering Capability   | Implementation                                      |
| ------------------------ | --------------------------------------------------- |
| Framework Architecture   | Modular layers and custom fixtures                  |
| UI Automation            | Page Object Model and reusable components           |
| API Automation           | Typed clients, authentication and schema validation |
| Database Testing         | SQLite, parameterized queries and transactions      |
| Integration Testing      | API-to-UI, API-to-Database and UI-to-Database       |
| Test Data Engineering    | Factories, seed data and lifecycle management       |
| Concurrency              | Parallel execution and resource isolation           |
| CI/CD                    | GitHub Actions workflows                            |
| Containerization         | Docker-based execution                              |
| Observability            | Reports, failure analysis and historical dashboards |
| Quality Engineering      | Automated framework quality gates                   |
| Configuration Management | Environment-based configuration and validation      |
| Security Practices       | Secret management and sanitized public reporting    |

### Recommended Demonstration Sequence

1. Review the framework architecture.
2. Execute UI and API automation.
3. Demonstrate database integration.
4. Execute data-driven scenarios.
5. Review advanced test data management.
6. Run parallel isolation stress tests.
7. Execute the consolidated quality gate.
8. Review the framework quality report.
9. Review historical execution dashboards.
10. Review GitHub Actions workflows.

### Quick Portfolio Demonstration

```bash
npm run quality:gate
npm run test:database
npm run test:data-driven
npm run test:data-management
npm run test:parallel
npm run test:parallel:stress
```

### Scope

This portfolio project demonstrates automation framework engineering using public test applications and local synthetic data.

The local database-backed applications provide reproducible integration scenarios without requiring access to a commercial application backend.

---

## Security and Configuration Practices

- Never commit `.env` files.
- Never commit real credentials or tokens.
- Use GitHub Actions secrets for sensitive values.
- Keep environment-specific configuration externalized.
- Review generated reports and evidence for sensitive information before publishing.
- Restrict destructive tests to approved test environments.
- Keep SQLite database files outside version control.
- Use parameterized SQL queries.
- Prevent production database seed mutations.
- Publish only sanitized aggregate dashboard metrics.
- Maintain isolated test resources.
- Clean up temporary database files after execution.

---

## Final Framework Status

| Area                    | Status    |
| ----------------------- | --------- |
| Framework Foundation    | Completed |
| UI Automation           | Completed |
| API Automation          | Completed |
| Database Automation     | Completed |
| Integration Testing     | Completed |
| Test Data Management    | Completed |
| Parallel Execution      | Completed |
| Cross-Browser Testing   | Completed |
| Docker Integration      | Completed |
| CI/CD Integration       | Completed |
| Advanced Reporting      | Completed |
| Historical Analytics    | Completed |
| Public Dashboard        | Completed |
| Quality Gates           | Completed |
| Portfolio Documentation | Completed |

---

## Author

Developed as a Senior SDET portfolio project to demonstrate practical expertise in:

- Playwright
- TypeScript
- Test automation architecture
- UI automation
- API testing
- Database testing
- Integration testing
- Test data engineering
- CI/CD
- Docker
- Reporting and analytics
- Quality engineering

GitHub: [DenishaNPatel](https://github.com/DenishaNPatel)

Repository: [Enterprise Playwright TypeScript Automation Framework](https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework)
