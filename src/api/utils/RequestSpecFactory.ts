import { ApiRequestSpec, HttpMethod } from '../types/ApiRequestSpec';

export class RequestSpecFactory {
    static create(
        method: HttpMethod,
        endpoint: string,
        options: Partial<ApiRequestSpec> = {},
    ): ApiRequestSpec {
        return {
            method,
            endpoint,
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                ...options.headers,
            },
            timeout: options.timeout ?? 15_000,
            authenticated: options.authenticated ?? false,
            params: options.params,
            data: options.data,
        };
    }

    static get(endpoint: string, params?: ApiRequestSpec['params']): ApiRequestSpec {
        return this.create('GET', endpoint, { params });
    }

    static post(endpoint: string, data: unknown, authenticated = false): ApiRequestSpec {
        return this.create('POST', endpoint, {
            data,
            authenticated,
        });
    }

    static put(endpoint: string, data: unknown): ApiRequestSpec {
        return this.create('PUT', endpoint, { data });
    }

    static patch(endpoint: string, data: unknown): ApiRequestSpec {
        return this.create('PATCH', endpoint, { data });
    }

    static delete(endpoint: string): ApiRequestSpec {
        return this.create('DELETE', endpoint);
    }
}
