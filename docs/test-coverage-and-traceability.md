# Test Coverage and Traceability

## 1. Purpose

This document defines the framework's automated test coverage, test objective traceability, and execution classification conventions.

The identifiers in this document represent framework-level test objectives. They are not externally approved product requirements.

## 2. Test Objective Catalogue

| Test Objective ID | Feature                    | Test Objective                                                                                  | Priority |
| ----------------- | -------------------------- | ----------------------------------------------------------------------------------------------- | -------- |
| TO-AUTH-001       | Authentication             | Verify successful login with valid credentials                                                  | High     |
| TO-AUTH-002       | Authentication             | Verify login rejection with an invalid username                                                 | High     |
| TO-AUTH-003       | Authentication             | Verify login rejection with an invalid password                                                 | High     |
| TO-AUTH-004       | Authentication             | Verify login rejection with both invalid credentials                                            | High     |
| TO-AUTH-005       | Authentication             | Verify login page elements are displayed                                                        | High     |
| TO-UI-001         | Product Management         | Verify product listing after login                                                              | High     |
| TO-UI-002         | Product Management         | Verify adding products to cart                                                                  | High     |
| TO-UI-003         | Product Management         | Verify navigation to shopping cart                                                              | Medium   |
| TO-UI-004         | Product Evidence           | Capture and validate product page evidence                                                      | Medium   |
| TO-UI-005         | Shopping Cart              | Verify products displayed in cart                                                               | High     |
| TO-UI-006         | Shopping Cart              | Verify product removal from cart                                                                | Medium   |
| TO-UI-007         | Shopping Cart              | Verify navigation to checkout                                                                   | High     |
| TO-API-001        | Posts API                  | Retrieve an existing post                                                                       | High     |
| TO-API-002        | Posts API                  | Create a post                                                                                   | High     |
| TO-API-003        | Posts API                  | Update an existing post                                                                         | Medium   |
| TO-API-004        | Posts API                  | Partially update an existing post                                                               | Medium   |
| TO-API-005        | Posts API                  | Delete a post                                                                                   | Medium   |
| TO-API-006        | Posts API                  | Handle requests for non-existing posts                                                          | High     |
| TO-API-007        | Posts API                  | Reject invalid create payloads                                                                  | High     |
| TO-API-008        | Posts API                  | Validate boundary post identifiers                                                              | Medium   |
| TO-API-009        | Posts API                  | Validate related user, post, and comment data                                                   | Medium   |
| TO-API-010        | Posts API                  | Validate response structure against JSON Schema                                                 | High     |
| TO-INT-001        | API-to-UI Integration      | Validate API data before executing a UI workflow                                                | High     |
| TO-REPORT-001     | Evidence Management        | Verify test evidence can be attached to execution results                                       | Medium   |
| TO-REPORT-002     | Evidence Management        | Verify evidence classification, availability, metadata and summaries                            | Medium   |
| TO-REPORT-003     | Execution Metrics          | Verify execution metrics, retry calculations and project-level statistics                       | High     |
| TO-REPORT-004     | Failure Analysis           | Verify failure classification, severity and diagnostic recommendations                          | Medium   |
| TO-REPORT-005     | Historical Analytics       | Verify historical execution trends and analytics calculations                                   | Medium   |
| TO-REPORT-006     | Historical Reporting       | Verify historical report persistence and dashboard data generation                              | Medium   |
| TO-REPORT-007     | Custom Reporting           | Verify custom reporter captures test results and metadata                                       | Medium   |
| TO-UNIT-001       | API Environment Protection | Verify production API write operations are blocked while permitted operations remain functional | High     |
| TO-UNIT-002       | Environment Guard          | Verify environment identification and environment-specific write protection                     | High     |

## 3. Test Coverage Inventory

### 3.1 API Testing

| Test File                             | Coverage                  |
| ------------------------------------- | ------------------------- |
| `tests/api/posts.crud.spec.ts`        | CRUD operations           |
| `tests/api/posts.spec.ts`             | Basic API operations      |
| `tests/api/posts.negative.spec.ts`    | Negative scenarios        |
| `tests/api/posts.boundary.spec.ts`    | Boundary value validation |
| `tests/api/posts.chaining.spec.ts`    | Request chaining          |
| `tests/api/schema-validation.spec.ts` | JSON schema validation    |

### 3.2 Integration Testing

| Test File                             | Coverage                                         |
| ------------------------------------- | ------------------------------------------------ |
| `tests/integration/api-to-ui.spec.ts` | API validation followed by UI workflow execution |

### 3.3 UI Testing

| Test File                                    | Coverage                              |
| -------------------------------------------- | ------------------------------------- |
| `tests/ui/auth/login.spec.ts`                | Authentication validation             |
| `tests/ui/auth/login-data-driven.spec.ts`    | Data-driven authentication            |
| `tests/ui/products/products.spec.ts`         | Product listing and cart interactions |
| `tests/ui/products/product-evidence.spec.ts` | Product screenshot evidence           |
| `tests/ui/checkout/cart.spec.ts`             | Cart and checkout workflows           |

### 3.4 Reporting Testing

| Test File                                                  | Coverage                                     |
| ---------------------------------------------------------- | -------------------------------------------- |
| `tests/reporting/evidence-integration.spec.ts`             | Evidence attachment integration              |
| `tests/reporting/evidence-manager.spec.ts`                 | Evidence management and metadata             |
| `tests/reporting/execution-metrics.spec.ts`                | Execution metrics calculation                |
| `tests/reporting/failure-analyzer.spec.ts`                 | Failure classification and analysis          |
| `tests/reporting/historical-analytics.spec.ts`             | Historical averages and execution trends     |
| `tests/reporting/historical-analytics-integration.spec.ts` | Historical storage and dashboard integration |
| `tests/reporting/reporter-validation.spec.ts`              | Basic reporter execution scenarios           |

### 3.5 Unit Testing

| Test File                                   | Coverage                                          |
| ------------------------------------------- | ------------------------------------------------- |
| `tests/unit/api-client-environment.spec.ts` | Environment-based API write protection            |
| `tests/unit/environment-guard.spec.ts`      | Environment classification and write restrictions |

### 3.6 Coverage Summary

| Category    | Specification Files |
| ----------- | ------------------: |
| API         |                   6 |
| Integration |                   1 |
| UI          |                   5 |
| Reporting   |                   7 |
| Unit        |                   2 |
| **Total**   |              **21** |

The inventory represents automated scenario coverage, not source-code coverage percentages.

## 4. Traceability Metadata Convention

Playwright test annotations are used to associate automated tests with test objectives.

| Annotation Type | Description                         | Example          |
| --------------- | ----------------------------------- | ---------------- |
| `requirement`   | Framework test objective identifier | `TO-AUTH-001`    |
| `feature`       | Functional area                     | `Authentication` |
| `priority`      | Test execution priority             | `High`           |

Example:

```typescript
{
    annotation: [
        { type: 'requirement', description: 'TO-AUTH-001' },
        { type: 'feature', description: 'Authentication' },
        { type: 'priority', description: 'High' },
    ],
}
```

The CustomReporter captures Playwright annotations in execution records. These records are persisted in the JSON execution reports and historical run reports.

## 5. Test Execution Tags

| Tag           | Purpose                                               |
| ------------- | ----------------------------------------------------- |
| `@smoke`      | Critical functionality validation                     |
| `@regression` | Regression test execution                             |
| `@read-only`  | Tests eligible for production validation after review |
| `@write`      | Tests that perform data-modifying operations          |

Tags classify execution behavior. They do not replace requirement annotations.

Production eligibility must remain conservative. Tests must not receive `@read-only` merely because they appear to use HTTP GET requests; their complete behavior must be reviewed.

## 6. Coverage and Reporting Limitations

- The current inventory describes automated scenario coverage.
- Source-code coverage instrumentation is not currently configured.
- Requirement-level coverage aggregation is not yet implemented.
- Test execution annotations are persisted, but dashboards do not currently provide requirement-level coverage metrics.
- Test objective identifiers should be updated when the corresponding scenarios or test scope change.

## 7. Future Enhancements

- Maintain consistent requirement annotations as new tests are introduced.
- Extend reporting to aggregate execution results by test objective.
- Display feature-level and requirement-level coverage in dashboards.
- Evaluate source-code coverage instrumentation separately from scenario coverage.
- Introduce a formal requirements mapping when an authoritative requirements specification becomes available.
