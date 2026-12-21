# API-to-Database Validation Architecture

## Overview

The framework provides API-to-database integration testing through a local REST API backed by SQLite.

The implementation verifies that API operations produce the expected persisted database state.

## Architecture

```text
Playwright Integration Tests
          |
          v
   Local REST API Server
          |
          v
     SQLite Client
          |
          v
      SQLite DB
          |
          v
    Query Executor
          |
          v
    Database Validator
```

## Components

| Component              | Responsibility                        |
| ---------------------- | ------------------------------------- |
| LocalDatabaseApiServer | Exposes local REST endpoints          |
| SQLiteClient           | Manages SQLite operations             |
| QueryExecutor          | Executes parameterized queries        |
| DatabaseValidator      | Verifies persisted records            |
| Local API fixture      | Manages server lifecycle              |
| API integration tests  | Validate API and database consistency |

## API Endpoints

| Method | Endpoint       | Expected behavior |
| ------ | -------------- | ----------------- |
| GET    | /api/users     | Retrieve users    |
| GET    | /api/users/:id | Retrieve a user   |
| POST   | /api/users     | Create a user     |
| PUT    | /api/users/:id | Update a user     |
| DELETE | /api/users/:id | Delete a user     |

## Validation Coverage

- API create operation and database persistence.
- API read operation against database records.
- API update operation and persisted changes.
- API delete operation and record removal.
- Duplicate email handling.
- Invalid payload handling.
- Missing record handling.
- Parameterized query protection.

## Isolation and Reliability

Each Playwright test receives its own SQLite database through the existing database fixture.

The local API server uses that test's database connection and an automatically allocated local port.

The server is stopped after the test completes.

## Security Considerations

- SQL values are passed through parameterized queries.
- Duplicate email addresses are rejected by a database constraint.
- Request payload size is limited.
- Invalid user payloads are rejected.
- The server binds to the local loopback interface.

## Future Extensions

- API-to-database schema validation.
- Referential integrity testing.
- Transactional API workflows.
- Multi-entity API-to-database validation.
- Contract validation between API and persistence models.
