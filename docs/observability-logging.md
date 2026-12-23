# Advanced Logging and Observability

## Overview

The framework uses Winston for structured logging and Node.js AsyncLocalStorage
for execution-context propagation.

The logging infrastructure provides:

- Structured JSON logs.
- Configurable log levels.
- Console and file transports.
- Execution correlation metadata.
- Automatic asynchronous context propagation.
- Sensitive-data redaction.
- Error and stack-trace enrichment.

## Architecture

```text
Playwright Test
      |
ExecutionContext Fixture
      |
AsyncLocalStorage
      |
      +---- Winston Logger
                |
                +---- Console Transport
                |
                +---- automation.log
```

## Execution Context

Each execution context contains:

- runId
- executionId
- projectName
- workerIndex
- parallelIndex
- testId
- retry

The logger automatically attaches the active execution context to log entries.

## Log Levels

| Level | Purpose                                          |
| ----- | ------------------------------------------------ |
| error | Execution and framework errors                   |
| warn  | Unexpected or potentially problematic conditions |
| info  | Test lifecycle and execution information         |
| debug | Detailed diagnostic information                  |

The default log level is `info`.

Set `LOG_LEVEL=debug` to enable debug logging.

## Log Output

Logs are written to:

- Console
- `logs/automation.log`

Log entries use JSON formatting and include timestamps.

## Sensitive Data Protection

The logger redacts sensitive object properties and common credential patterns.

Protected information includes:

- Passwords
- Tokens
- Authorization values
- API keys
- Secrets
- Credentials
- Cookies
- Session identifiers

Sensitive information should never be deliberately written to logs.

## Execution Correlation

The execution context is propagated through asynchronous operations using
AsyncLocalStorage.

This supports correlation of logs with:

- Test IDs
- Execution IDs
- CI run IDs
- Browser projects
- Workers
- Retry attempts

## Validation

Run the logging tests:

```bash
npm run test:logging
```

Run framework validation:

```bash
npm run typecheck
npm run lint
npm run format:check
```

## Future Extensions

OpenTelemetry integration will extend this foundation with distributed
tracing, spans, and trace correlation.
