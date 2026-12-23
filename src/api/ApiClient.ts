import { APIRequestContext, APIResponse } from '@playwright/test';

import { SpanKind, SpanStatusCode } from '@opentelemetry/api';

import { ApiRequestSpec } from './types/ApiRequestSpec';
import { ApiResponse } from './ApiResponse';
import { TokenManager } from './auth/TokenManager';
import { EnvironmentGuard } from '../config/EnvironmentGuard';

import { TracingService, TraceContext } from '../observability/tracing';

type WriteOperationGuard = () => void;

export class ApiClient {
    constructor(
        private readonly requestContext: APIRequestContext,
        private readonly baseUrl: string,
        private readonly tokenManager?: TokenManager,
        private readonly validateWriteOperation: WriteOperationGuard = () =>
            EnvironmentGuard.validateWriteOperation(),
    ) {}

    async request<T = unknown>(spec: ApiRequestSpec): Promise<ApiResponse<T>> {
        const method = spec.method.toUpperCase();

        // Preserve production write-operation protection.
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            this.validateWriteOperation();
        }

        const headers: Record<string, string> = {
            ...spec.headers,
        };

        if (spec.authenticated) {
            if (!this.tokenManager) {
                throw new Error(
                    'This request requires authentication, but no TokenManager was configured.',
                );
            }

            const token = await this.tokenManager.getAccessToken();

            headers.Authorization = `Bearer ${token}`;
        }

        const url = this.resolveUrl(spec.endpoint);
        const parsedUrl = new URL(url);

        return TracingService.withSpan(
            `HTTP ${method}`,
            {
                'http.request.method': method,
                'server.address': parsedUrl.hostname,
                'url.scheme': parsedUrl.protocol.replace(':', ''),
                'url.path': parsedUrl.pathname,
                ...(parsedUrl.port ? { 'server.port': Number(parsedUrl.port) } : {}),
            },
            async (span) => {
                const raw: APIResponse = await this.requestContext.fetch(url, {
                    method: spec.method,
                    headers,
                    params: spec.params,
                    data: spec.data,
                    timeout: spec.timeout ?? 15_000,
                    failOnStatusCode: false,
                });

                const status = raw.status();

                span.setAttribute('http.response.status_code', status);

                if (status >= 400) {
                    span.setStatus({
                        code: SpanStatusCode.ERROR,
                        message: 'HTTP request failed',
                    });

                    span.setAttribute('error.type', 'HttpError');
                }

                const text = await raw.text();
                const data = this.parseBody<T>(text);

                return {
                    status,
                    ok: raw.ok(),
                    headers: raw.headers(),
                    data,
                    raw,
                };
            },
            SpanKind.CLIENT,
            TraceContext.getTestSpan(),
        );
    }

    private resolveUrl(endpoint: string): string {
        if (/^https?:\/\//i.test(endpoint)) {
            return endpoint;
        }

        const normalizedBaseUrl = this.baseUrl.endsWith('/') ? this.baseUrl : `${this.baseUrl}/`;

        return new URL(endpoint.replace(/^\/+/, ''), normalizedBaseUrl).toString();
    }

    private parseBody<T>(body: string): T {
        if (!body) {
            return undefined as T;
        }

        try {
            return JSON.parse(body) as T;
        } catch {
            return body as T;
        }
    }
}
