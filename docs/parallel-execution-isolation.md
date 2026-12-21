# Parallel Execution and Isolation

## Overview

The framework supports parallel test execution using
independent execution contexts and isolated resources.

## Architecture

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

## Execution Context

Each test receives a unique execution identifier containing
a run identifier and UUID.

The context also records:

- Browser project
- Worker index
- Parallel index
- Test identifier
- Retry attempt

## Database Isolation

Each test receives a separate SQLite database within
its unique resource directory.

Database connections are closed before resource
directories are removed.

## Resource Cleanup

Fixture teardown removes the isolated directory and
its associated SQLite files.

## Stress Testing

The stress suite validates 20 independent database
executions with 10 records per execution.

Repeated execution helps identify concurrency
and isolation regressions.

## Execution Commands

- npm run test:parallel
- npm run test:parallel:stress
- npm run test:parallel:cross-browser

## Design Principles

- Test independence
- Unique resource allocation
- Deterministic cleanup
- Parallel-safe database access
- Retry isolation
- Cross-browser compatibility
