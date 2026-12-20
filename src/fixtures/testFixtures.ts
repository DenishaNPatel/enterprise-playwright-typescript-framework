import { test as base, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

import { ApiUtils } from '../utils/ApiUtils';
import { configManager } from '../config/ConfigManager';

import { ApiClient } from '../api/ApiClient';
import { PostsApi } from '../api/endpoints/PostsApi';
import { UsersApi } from '../api/endpoints/UsersApi';
import { CommentsApi } from '../api/endpoints/CommentsApi';

import { TokenManager } from '../api/auth/TokenManager';
import { EnvironmentTokenProvider } from '../api/auth/TokenProvider';

type TestFixtures = {
    loginPage: LoginPage;
    productsPage: ProductsPage;
    cartPage: CartPage;
    apiUtils: ApiUtils;

    apiClient: ApiClient;
    postsApi: PostsApi;
    usersApi: UsersApi;
    commentsApi: CommentsApi;
};

export const test = base.extend<TestFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    apiUtils: async ({ request }, use) => {
        const apiUtils = new ApiUtils(request, configManager.get('apiBaseUrl'));

        await use(apiUtils);
    },

    apiClient: async ({ request }, use) => {
        const tokenManager = new TokenManager(new EnvironmentTokenProvider());

        const client = new ApiClient(request, configManager.get('apiBaseUrl'), tokenManager);

        await use(client);
    },

    postsApi: async ({ apiClient }, use) => {
        await use(new PostsApi(apiClient));
    },

    usersApi: async ({ apiClient }, use) => {
        await use(new UsersApi(apiClient));
    },

    commentsApi: async ({ apiClient }, use) => {
        await use(new CommentsApi(apiClient));
    },
});

export { expect };
