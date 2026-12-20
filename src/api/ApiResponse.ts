import { APIResponse } from '@playwright/test';

export interface ApiResponse<T> {
    status: number;
    ok: boolean;
    headers: Record<string, string>;
    data: T;
    raw: APIResponse;
}
