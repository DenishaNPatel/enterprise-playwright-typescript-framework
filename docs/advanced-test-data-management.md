# Advanced Test Data Management

## Overview

The framework provides reusable test-data generation, uniqueness, lifecycle cleanup, seed insertion, and environment-aware data loading.

## Architecture

| Component                  | Responsibility                              |
| -------------------------- | ------------------------------------------- |
| TestDataFactory            | Generates typed users and products          |
| UniqueDataGenerator        | Generates UUID-based identifiers and emails |
| TestDataLifecycleManager   | Tracks and executes cleanup actions         |
| SeedDataManager            | Inserts validated seed records              |
| EnvironmentTestDataManager | Loads environment-specific datasets         |

## Data Generation

Generated records support overrides and batch creation.

Unique identifiers use cryptographic UUIDs to avoid collisions during parallel execution.

## Lifecycle Management

Cleanup actions:

- Are registered during test execution.
- Execute in reverse registration order.
- Continue after individual cleanup failures.
- Report failures using AggregateError.
- Execute only once.

## Seed Data

Seed data is loaded from JSON and validated through Zod before insertion.

SQL values use parameterized statements. Table and column identifiers are validated separately.

Seed insertion is blocked in production.

## Environment Management

Environment-specific data is stored under:

- test-data/environments/qa
- test-data/environments/staging
- test-data/environments/production

The environment manager does not fall back to another environment's dataset.

Production metadata is read-only, and mutation requests are rejected.

## Parallel Execution

The framework uses:

- Per-test SQLite database files.
- Browser and worker identifiers in database filenames.
- UUID-based generated records.
- Independent test lifecycle managers.

## Test Coverage

- Unique record generation
- Batch generation
- Custom data overrides
- Invalid batch sizes
- Cleanup ordering and idempotency
- Cleanup failure handling
- Seed insertion and SQL identifier validation
- Production mutation protection
- Environment-specific metadata loading
