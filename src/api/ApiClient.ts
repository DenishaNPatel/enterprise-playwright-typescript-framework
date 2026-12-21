import { APIRequestContext, APIResponse } from '@playwright/test';

import { ApiRequestSpec } from './types/ApiRequestSpec';
import { ApiResponse } from './ApiResponse';
import { TokenManager } from './auth/TokenManager';
import { EnvironmentGuard } from '../config/EnvironmentGuard';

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

        const raw: APIResponse = await this.requestContext.fetch(url, {
            method: spec.method,
            headers,
            params: spec.params,
            data: spec.data,
            timeout: spec.timeout ?? 15_000,
            failOnStatusCode: false,
        });

        const text = await raw.text();
        const data = this.parseBody<T>(text);

        return {
            status: raw.status(),
            ok: raw.ok(),
            headers: raw.headers(),
            data,
            raw,
        };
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
