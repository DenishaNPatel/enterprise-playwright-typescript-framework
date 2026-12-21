# Framework Validation and Quality Gates

## Overview

The framework includes automated quality gates to validate
its architecture, dependencies, code quality and health.

## Quality Architecture

```mermaid
flowchart TD
    A[GitHub Push / Pull Request] --> B[Framework Health Check]
    B --> C[Architecture Validation]
    C --> D[Dependency Validation]
    D --> E[TypeScript Validation]
    E --> F[ESLint Validation]
    F --> G[Formatting Validation]
    G --> H[Framework Self-Tests]
    H --> I[Quality Report]
```

## Validation Components

| Component             | Responsibility                     |
| --------------------- | ---------------------------------- |
| FrameworkHealthCheck  | Required files and directories     |
| ArchitectureValidator | Module exports and test structure  |
| DependencyValidator   | Required package declarations      |
| QualityGate           | Validation execution and reporting |

## Quality Report

The framework generates a JSON report at:

test-results/quality/framework-health.json

The report contains:

- Execution timestamp
- Overall health status
- Individual validation results
- Validation duration
- Passed and failed check counts
- Failure details

## Quality Gate Commands

- npm run quality:health
- npm run test:quality
- npm run quality:gate

## CI Integration

GitHub Actions executes quality checks on pushes,
pull requests and manual workflow dispatch.

Failed checks return a non-zero exit code and fail
the quality gate.

## Design Principles

- Early failure detection
- Architecture consistency
- Automated quality validation
- Maintainability
- CI feedback
- Framework self-testing
