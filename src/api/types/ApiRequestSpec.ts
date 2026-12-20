export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestSpec {
    method: HttpMethod;
    endpoint: string;
    headers?: Record<string, string>;
    params?: Record<string, string | number | boolean>;
    data?: unknown;
    timeout?: number;
    authenticated?: boolean;
}
