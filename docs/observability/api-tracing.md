# API Request Tracing

## Overview

The framework uses OpenTelemetry to instrument API requests executed through
the ApiClient.

Each API request generates a CLIENT span associated with the active test
execution span.

## Recorded attributes

| Attribute                 | Description                           |
| ------------------------- | ------------------------------------- |
| http.request.method       | HTTP method                           |
| server.address            | Target hostname                       |
| server.port               | Target port, when specified           |
| url.scheme                | HTTP or HTTPS                         |
| url.path                  | Request path without query parameters |
| http.response.status_code | HTTP response status                  |
| error.type                | Error classification                  |

## Trace hierarchy

Test Execution Span
|
+-- HTTP GET
|
+-- HTTP POST
|
+-- HTTP DELETE

All child API spans share the parent test trace ID.

## Error handling

HTTP responses with status codes >= 400 are marked as ERROR.

Network exceptions are recorded as span exception events and include
error status and error type.

Exceptions are rethrown to preserve existing API client behavior.

## Sensitive data protection

The tracing implementation does not record:

- Authorization tokens
- Request headers
- Request bodies
- Response bodies
- Query parameter values

Only the URL path is recorded.

## Export configuration

TRACING_ENABLED=true
TRACING_EXPORT_MODE=console
OTEL_SERVICE_NAME=enterprise-playwright-framework

Supported export modes:

- console
- none

Automated integration tests use InMemorySpanExporter without registering
a global OpenTelemetry provider.
