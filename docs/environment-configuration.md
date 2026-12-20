# Environment Configuration

## Overview

The framework supports three execution environments:

| Environment | Purpose                           | Test execution  |
| ----------- | --------------------------------- | --------------- |
| QA          | Functional and regression testing | All tests       |
| Staging     | Pre-release validation            | All tests       |
| Production  | Controlled validation             | Read-only tests |

## Environment Variables

| Variable                | Description                        |
| ----------------------- | ---------------------------------- |
| ENV                     | Target execution environment       |
| QA_BASE_URL             | QA application URL                 |
| STAGING_BASE_URL        | Staging application URL            |
| PRODUCTION_BASE_URL     | Production application URL         |
| QA_API_BASE_URL         | QA API endpoint                    |
| STAGING_API_BASE_URL    | Staging API endpoint               |
| PRODUCTION_API_BASE_URL | Production API endpoint            |
| TEST_USERNAME           | Test account username              |
| TEST_PASSWORD           | Test account password              |
| API_TOKEN               | API authentication token           |
| ALLOW_PRODUCTION_TESTS  | Production execution authorization |
| LOG_LEVEL               | Logging verbosity                  |

## Supported Environments

- qa
- staging
- production

The default environment is QA.

## Local Execution

Run QA tests:

    npm run test:qa

Run QA API tests:

    npm run test:qa:api

Run staging tests:

    npm run test:staging

Run staging integration tests:

    npm run test:staging:integration

## Production Safety Controls

Production execution is blocked by default.

The framework implements the following controls:

- Explicit production authorization.
- Read-only test filtering.
- API write-operation protection.
- GitHub Environment approval.
- Production deployment branch restrictions.

### Test Tags

| Tag         | Purpose                            |
| ----------- | ---------------------------------- |
| @smoke      | Critical functionality validation  |
| @regression | Regression coverage                |
| @read-only  | Eligible for production validation |
| @write      | Tests that modify application data |

Only reviewed tests tagged @read-only should be
eligible for production execution.

## GitHub Actions

The CI/CD pipeline supports:

- Automatic QA execution on push and pull requests.
- Manual environment selection.
- Cross-browser UI testing.
- API automation testing.
- API and UI integration testing.
- Test result artifact uploads.
- Protected production execution.

Production execution requires manual workflow
dispatch from main and environment approval.

## Credential Management

Local credentials are maintained in the .env file.

GitHub Actions credentials are maintained using
GitHub Secrets.

Never commit credentials or .env files to Git.

## Configuration Validation

The framework validates configuration during startup.

Execution fails when:

- A required environment URL is missing.
- A configured URL has an invalid format.
- Required credentials are missing.
- Production execution is unauthorized.

Production API write operations are prohibited
by the EnvironmentGuard.
