# Enterprise Playwright TypeScript Automation Framework

A scalable, maintainable and reusable end-to-end test automation framework built using **Playwright, TypeScript and Node.js**.

This project demonstrates enterprise-style automation framework design, UI testing, API automation, reusable components, test configuration, reporting and CI/CD integration.

## Project Objectives

- Build a maintainable Playwright automation framework.
- Implement Page Object Model (POM).
- Use TypeScript for type-safe automation development.
- Create reusable fixtures and utilities.
- Support UI and API automation.
- Implement environment-based test execution.
- Support parallel execution and cross-browser testing.
- Generate detailed execution reports.
- Integrate automated tests with CI/CD pipelines.
- Support containerized test execution using Docker.

## Technology Stack

| Technology | Purpose |
|---|---|
| Playwright | Browser automation and testing |
| TypeScript | Programming language |
| Node.js | JavaScript runtime |
| npm | Package management |
| dotenv | Environment configuration |
| Prettier | Code formatting |
| Git | Version control |
| GitHub Actions | CI/CD integration |
| Docker | Containerized execution |

## Application Under Test

[ SauceDemo ](https://www.saucedemo.com/)

The framework uses SauceDemo as its initial application under test.

Planned test coverage includes:

- Login and authentication
- Product listing and selection
- Shopping cart
- Checkout process
- Order confirmation
- Negative scenarios

## Framework Architecture

```text
enterprise-playwright-framework/
│
├── tests/
│   ├── ui/
│   ├── api/
│   └── regression/
│
├── src/
│   ├── pages/
│   ├── components/
│   ├── fixtures/
│   ├── api/
│   ├── config/
│   ├── utils/
│   └── constants/
│
├── test-data/
├── .github/
│   └── workflows/
│
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

### Architectural Components

| Component | Responsibility |
|---|---|
| Tests | Contains UI and API test scenarios |
| Pages | Encapsulates page-specific interactions |
| Components | Contains reusable UI components |
| Fixtures | Manages test dependencies and lifecycle |
| API | Contains API clients, endpoints and models |
| Config | Manages environment configuration |
| Utils | Contains reusable utilities |
| Test Data | Maintains test data |

## Prerequisites

Install the following before setting up the project:

- Node.js 22 or a supported newer version
- npm
- Git
- Visual Studio Code
- Google Chrome (optional for the default Playwright-managed Chromium setup)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/DenishaNPatel/enterprise-playwright-typescript-framework.git

cd enterprise-playwright-typescript-framework
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Install Playwright Browser

```bash
npx playwright install chromium
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
BASE_URL=https://www.saucedemo.com
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce
ENV=qa
```

Do not commit `.env` or real credentials to GitHub.

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headed Mode

```bash
npm run test:headed
```

### Run Tests in Playwright UI Mode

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

### Run TypeScript Validation

```bash
npm run typecheck
```

### View HTML Test Report

```bash
npm run test:report
```

## Test Reporting

The framework uses the built-in Playwright HTML Reporter.

Execution evidence includes:

- Passed and failed test cases
- Error details
- Screenshots on failure
- Videos retained for failed tests
- Trace files for debugging

## Development Roadmap

The framework will be enhanced incrementally.

- [x] Project initialization
- [x] TypeScript configuration
- [x] Playwright configuration
- [x] Environment configuration
- [x] Initial UI login tests
- [ ] Page Object Model implementation
- [ ] Custom Playwright fixtures
- [ ] Reusable UI components
- [ ] API automation framework
- [ ] API schema validation
- [ ] Data-driven testing
- [ ] Authentication state management
- [ ] Cross-browser execution
- [ ] Parallel execution optimization
- [ ] Advanced reporting with Allure
- [ ] Logging and debugging utilities
- [ ] ESLint and code quality checks
- [ ] GitHub Actions CI/CD
- [ ] Docker integration
- [ ] Database validation

## Engineering Principles

The framework follows these principles:

- Separation of concerns
- Reusable components
- Type safety
- Maintainability
- Test isolation
- Configuration management
- Scalable test architecture
- Reliable execution
- Meaningful test reporting

## Page Object Model and Custom Fixtures

The framework uses the Page Object Model to separate application interactions from test scenarios.

### Page Objects

| Page Object | Responsibility |
|---|---|
| BasePage | Common page operations |
| LoginPage | Login interactions and validation |
| ProductsPage | Product listing and cart operations |
| CartPage | Shopping cart operations |

### Custom Fixtures

Custom Playwright fixtures are implemented in:

`src/fixtures/testFixtures.ts`

The fixtures inject page objects into test functions and reuse Playwright's built-in test-scoped `page` fixture.

Example:

```typescript
test('should add a product to cart', async ({
    loginPage,
    productsPage,
    cartPage
}) => {
    await loginPage.goto();

    await loginPage.login(
        'standard_user',
        'secret_sauce'
    );

    await productsPage.addProductToCart(
        'sauce-labs-backpack'
    );

    await productsPage.openCart();

    await expect(cartPage.itemNames)
        .toContainText('Sauce Labs Backpack');
});
```

### Design Principles

- Dependency injection through Playwright fixtures
- Test-scoped page objects
- Browser context isolation
- Reusable page components
- Separation of test scenarios and UI implementation
- Minimal shared base-page functionality

### Current UI Test Coverage

- Login page validation
- Successful login
- Invalid login
- Product listing
- Add product to cart
- Shopping cart validation
- Remove product from cart
- Checkout navigation

## Framework Utilities and Test Data Management

Stage 3 introduces reusable framework utilities for configuration, test data, logging, synchronization, screenshots and API operations.

### Configuration Management

File: `src/config/ConfigManager.ts`

The ConfigManager provides centralized, typed environment configuration.

Supported environments:

- QA
- Staging
- Production

Configuration is validated using Zod.

Example environment variables:

```env
ENV=qa
BASE_URL=https://www.saucedemo.com
API_BASE_URL=https://jsonplaceholder.typicode.com
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce
LOG_LEVEL=info
```

Environment-specific URLs can be configured using `QA_BASE_URL`, `STAGING_BASE_URL` and `PRODUCTION_BASE_URL`.

### Test Data Management

Files:

- `src/utils/TestDataManager.ts`
- `src/utils/testDataSchemas.ts`
- `test-data/loginData.json`

Test data is maintained separately from test implementation.

The TestDataManager loads JSON files and validates their structure using Zod schemas.

Benefits:

- Reusable test data
- Runtime validation
- Type-safe test scenarios
- Easier maintenance
- Data-driven execution

### Logging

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

Playwright's auto-waiting and web-first assertions remain the preferred synchronization mechanism. Fixed sleeps should be avoided.

### Screenshot Utilities

File: `src/utils/ScreenshotUtils.ts`

Provides:

- Named screenshot capture
- Full-page screenshot support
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

### Custom Fixture Extensions

File: `src/fixtures/testFixtures.ts`

The custom fixture layer now provides:

- LoginPage
- ProductsPage
- CartPage
- ApiUtils

These are test-scoped fixtures that reuse Playwright's managed `page` and `request` dependencies.

### Data-Driven Testing

The framework supports generating independent tests from validated JSON scenarios.

Current login scenarios:

- Valid credentials
- Invalid username
- Invalid password
- Invalid username and password

Each scenario is reported and executed independently.

### API Test Coverage

The initial API suite demonstrates:

- GET post by ID
- POST create post
- GET unknown post
- HTTP status validation
- Response body validation

JSONPlaceholder is used as a public practice API. Its simulated POST responses should not be treated as persistent database records.

### Current Framework Capabilities

- [x] Page Object Model
- [x] Custom Playwright fixtures
- [x] Centralized configuration
- [x] Zod configuration validation
- [x] JSON test-data management
- [x] Data-driven login tests
- [x] Structured logging
- [x] Reusable wait utilities
- [x] Screenshot capture and report attachments
- [x] Reusable API request utility
- [x] UI and API test examples

### Engineering Principles

- Single responsibility
- Separation of concerns
- Dependency injection
- Type safety
- Test isolation
- Runtime data validation
- Reusable abstractions
- Secure configuration management
- Diagnostic logging
- Reliable test synchronization

## Stage 4 — Advanced API Automation

Stage 4 extends the Enterprise Playwright TypeScript Automation Framework with a reusable API automation architecture.

### Architecture

The API automation layer follows a layered design:

| Layer | Responsibility |
|---|---|
| API Client | Executes HTTP requests and manages common headers, URLs, and authentication |
| Authentication | Retrieves, caches, and refreshes bearer tokens through a configurable provider |
| Endpoint classes | Expose reusable methods for Posts, Users, and Comments |
| Request specifications | Standardize HTTP methods, payloads, headers, query parameters, and timeouts |
| Type models | Define request and response contracts |
| Zod | Validates outgoing request data at runtime |
| AJV | Validates API responses against JSON Schema |
| Playwright fixtures | Create test-scoped API clients and endpoint objects |
| API tests | Validate CRUD, chaining, negative, boundary, and schema scenarios |
| Integration tests | Coordinate API preconditions and UI workflows |

### API endpoints

The demo uses JSONPlaceholder:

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

For production projects, connect `FunctionTokenProvider` to the application's actual OAuth or authentication endpoint. Store credentials in environment variables or CI/CD secrets.

### Validation strategy

- TypeScript interfaces define request and response structures.
- Zod validates request payloads before sending them.
- AJV validates response objects against JSON Schema.
- API tests assert HTTP status codes and business data separately.

### Test coverage

| Test file | Coverage |
|---|---|
| `posts.crud.spec.ts` | Create, retrieve, update, patch, and delete |
| `posts.chaining.spec.ts` | User → Posts → Comments request chaining |
| `posts.negative.spec.ts` | Missing resources and invalid request payloads |
| `posts.boundary.spec.ts` | First, last, zero, and out-of-range IDs |
| `schema-validation.spec.ts` | Valid and invalid response contracts |
| `api-to-ui.spec.ts` | API precondition followed by UI login workflow |

### Run Stage 4 tests

```bash
npm run typecheck
npm run test:api
npm run test:integration
npm run test:stage4
```

### Important demo limitation

JSONPlaceholder is a simulated REST API. POST, PUT, PATCH, and DELETE return representative responses but do not persist changes. The CRUD tests therefore validate the returned responses rather than assuming that subsequent GET requests will reflect those changes.

The API-to-UI test demonstrates orchestration between two demo applications. For a real end-to-end integration test, connect both layers to the same application backend.

### Engineering principles

- Keep HTTP communication in the API client.
- Keep endpoint-specific behavior in endpoint classes.
- Keep assertions in test files.
- Avoid hard-coded tokens and credentials.
- Use test-scoped fixtures to support parallel execution.
- Validate both request payloads and response contracts.
- Keep API and UI test responsibilities separate, while allowing integration tests to coordinate both layers.

## Stage 5 — CI/CD, Cross-Browser Execution and Docker

Stage 5 makes the Enterprise Playwright TypeScript Automation Framework suitable for continuous integration and containerized execution.

### CI/CD architecture

The framework uses GitHub Actions to automate:

- TypeScript compilation and type checking
- API automation tests
- Chromium, Firefox, and WebKit UI tests
- API-to-UI integration tests
- Scheduled regression execution
- Test report and failure artifact uploads

### GitHub Actions workflows

| Workflow | Purpose |
|---|---|
| `playwright-tests.yml` | Runs on pushes, pull requests, and manual triggers |
| `scheduled-regression.yml` | Runs scheduled weekday regression tests |

The main pipeline separates API, UI, and integration tests into independent jobs. UI tests use a browser matrix to execute across Chromium, Firefox, and WebKit.

### Cross-browser execution

Run tests against individual browsers:

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

CI execution uses two workers and two retries. Local execution retains the Playwright default worker configuration.

### Reports and artifacts

The framework generates:

- Playwright HTML report
- JUnit XML report
- Screenshots on failure
- Videos retained on failure
- Playwright traces retained on failure

GitHub Actions uploads the results as workflow artifacts so that failures can be investigated after execution.

### Docker support

The framework includes:

- `docker/Dockerfile`
- `.dockerignore`
- `docker-compose.yml`

Build the image:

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

### Environment management

The framework supports:

- QA
- Staging
- Production

Environment-specific URLs and credentials are supplied through environment variables and GitHub Actions secrets.

Production test execution should be restricted to approved, non-destructive smoke tests. Destructive workflows should use isolated QA or staging environments.

### CI/CD engineering practices

- Use `npm ci` for reproducible dependency installation.
- Use GitHub Secrets for sensitive credentials.
- Run TypeScript checks before test execution.
- Separate API, UI, and integration jobs.
- Use browser matrix execution for cross-browser coverage.
- Upload reports even when tests fail.
- Retain traces, screenshots, and videos for debugging.
- Use Docker to standardize the runtime environment.
- Use scheduled regression tests to identify issues outside normal development cycles.

### GitHub Actions status badge

Add this badge near the top of the README after committing the workflow:

```markdown
![Playwright Tests](https://github.com/YOUR_USERNAME/YOUR_REPOSITORY/actions/workflows/playwright-tests.yml/badge.svg)
```

Replace `YOUR_USERNAME` and `YOUR_REPOSITORY` with your GitHub account and repository details.

## Author

Developed as a Senior SDET portfolio project to demonstrate practical expertise in Playwright, TypeScript, test automation architecture, API testing and quality engineering.

