# UI-to-Database Validation Architecture

## Overview

The framework supports end-to-end UI-to-database integration testing.

Browser interactions are sent to a local UI application, which communicates with the local REST API. The API persists user data in SQLite.

Playwright independently validates the resulting database state.

## Architecture

```text
Playwright Test
      |
      v
DatabaseUsersPage
      |
      v
Browser UI
      |
      v
LocalDatabaseUiServer
      |
      v
LocalDatabaseApiServer
      |
      v
SQLiteClient
      |
      v
SQLite Database
      |
      v
DatabaseValidator
```

## Components

| Component              | Responsibility                       |
| ---------------------- | ------------------------------------ |
| DatabaseUsersPage      | Browser interactions and UI locators |
| LocalDatabaseUiServer  | Serves UI and proxies API requests   |
| LocalDatabaseApiServer | Handles user CRUD operations         |
| SQLiteClient           | Database connection and execution    |
| DatabaseValidator      | Verifies persisted database state    |
| Playwright fixtures    | Manage server and database lifecycle |

## UI Capabilities

- Create users.
- View users.
- Update user details.
- Delete users.
- Refresh the user list.
- Display API validation errors.

## Integration Test Coverage

- UI user creation and SQLite persistence.
- UI user update and database consistency.
- UI user deletion and database record removal.
- Invalid form submission and database integrity.
- UI refresh and persisted data retrieval.

## Test Isolation

Each Playwright test receives its own SQLite database.

The API server and UI server are started using test-scoped fixtures.

The UI server forwards API requests to the corresponding test's API server.

Both servers are stopped during fixture teardown, and the SQLite database is closed and cleaned up.

## Reliability and Security

- API database operations use parameterized SQL.
- User data is rendered using DOM text content.
- UI and API servers bind to the loopback interface.
- The UI server proxies only API routes.
- Database assertions are independent of browser assertions.
- Each test receives an isolated database.

## Future Extensions

- Authentication and authorization workflows.
- Multi-entity UI-to-database validation.
- Referential integrity testing.
- Database audit-field validation.
- Concurrent UI data modification scenarios.
