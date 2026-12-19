
import {
    APIRequestContext,
    APIResponse,
} from '@playwright/test';

import { EnvironmentGuard } from '../config/EnvironmentGuard';

type ApiRequestOptions =
    NonNullable<Parameters<APIRequestContext['get']>[1]>;

type ApiWriteOptions =
    NonNullable<Parameters<APIRequestContext['post']>[1]>;

export class ApiUtils {

    constructor(
        private readonly request: APIRequestContext,
        private readonly baseUrl: string
    ) {}

    private resolveUrl(endpoint: string): string {

        if (/^https?:\/\//i.test(endpoint)) {
            return endpoint;
        }

        return new URL(
            endpoint.replace(/^\/+/, ''),
            `${this.baseUrl.replace(/\/+$/, '')}/`
        ).toString();
    }

    async get(
        endpoint: string,
        options: ApiRequestOptions = {}
    ): Promise<APIResponse> {

        return this.request.get(
            this.resolveUrl(endpoint),
            options
        );
    }

    async post(
        endpoint: string,
        options: ApiWriteOptions = {}
    ): Promise<APIResponse> {

        EnvironmentGuard.validateWriteOperation();

        return this.request.post(
            this.resolveUrl(endpoint),
            options
        );
    }

    async put(
        endpoint: string,
        options: ApiWriteOptions = {}
    ): Promise<APIResponse> {

        EnvironmentGuard.validateWriteOperation();

        return this.request.put(
            this.resolveUrl(endpoint),
            options
        );
    }

    async patch(
        endpoint: string,
        options: ApiWriteOptions = {}
    ): Promise<APIResponse> {

        EnvironmentGuard.validateWriteOperation();

        return this.request.patch(
            this.resolveUrl(endpoint),
            options
        );
    }

    async delete(
        endpoint: string,
        options: ApiRequestOptions = {}
    ): Promise<APIResponse> {

        EnvironmentGuard.validateWriteOperation();

        return this.request.delete(
            this.resolveUrl(endpoint),
            options
        );
    }
}
