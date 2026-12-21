# Data-Driven Testing Architecture

## Overview

The framework supports reusable data-driven testing through JSON and CSV datasets, Zod validation, and a generic TestDataProvider.

## Architecture

| Component        | Responsibility                           |
| ---------------- | ---------------------------------------- |
| TestDataManager  | Loads JSON and CSV datasets              |
| TestDataProvider | Filters, finds, and groups test records  |
| testDataSchemas  | Defines Zod schemas and TypeScript types |
| test-data/       | Stores external test datasets            |

## Supported Formats

### JSON

- Structured test scenarios
- Database boundary-value datasets
- Existing login test data

### CSV

- API payload datasets
- Tabular test scenarios
- Header-based field mapping

All loaded datasets are validated using their corresponding Zod schema.

## Data Integrity and Security

- Rejects absolute paths and parent-directory traversal.
- Restricts supported file extensions to JSON and CSV.
- Rejects malformed CSV structures and duplicate headers.
- Validates loaded data before returning it.
- Converts CSV fields through schema transformations where required.

## Data Provider Capabilities

- Retrieve the complete dataset.
- Filter records using predicates.
- Find individual records.
- Group records by a selected property.
- Retrieve dataset counts.

## Test Coverage

| Test suite                 | Coverage                                    |
| -------------------------- | ------------------------------------------- |
| TestDataManager            | JSON, CSV, schema validation, path security |
| TestDataProvider           | Filtering, finding, grouping, counting      |
| Database data-driven tests | Minimum, maximum, invalid boundary values   |
| API data-driven tests      | Positive and negative user payloads         |

## Design Principles

- Reuse existing framework utilities.
- Keep test data separate from test implementation.
- Use strongly typed schemas.
- Avoid duplicating test scenarios.
- Keep datasets independently maintainable.
