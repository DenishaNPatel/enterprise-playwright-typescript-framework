
import { test as base, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

import { ApiUtils } from '../utils/ApiUtils';
import { configManager } from '../config/ConfigManager';

type FrameworkFixtures = {
    loginPage: LoginPage;
    productsPage: ProductsPage;
    cartPage: CartPage;
    apiUtils: ApiUtils;
};

export const test = base.extend<FrameworkFixtures>({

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

        const apiUtils = new ApiUtils(
            request,
            configManager.get('apiBaseUrl')
        );

        await use(apiUtils);
    },

});

export { expect };
