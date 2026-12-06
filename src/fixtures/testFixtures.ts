
import { test as base, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

/**
 * Define the custom fixtures available to our tests.
 */
type FrameworkFixtures = {
    loginPage: LoginPage;
    productsPage: ProductsPage;
    cartPage: CartPage;
};

/**
 * Extend Playwright's built-in test with custom page objects.
 */
export const test = base.extend<FrameworkFixtures>({

    loginPage: async ({ page }, use) => {

        const loginPage = new LoginPage(page);

        await use(loginPage);
    },

    productsPage: async ({ page }, use) => {

        const productsPage = new ProductsPage(page);

        await use(productsPage);
    },

    cartPage: async ({ page }, use) => {

        const cartPage = new CartPage(page);

        await use(cartPage);
    }

});

export { expect };
