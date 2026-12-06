
import { test, expect } from '../../../src/fixtures/testFixtures';

test.describe('Login functionality', () => {

    test('should display the login page', async ({ loginPage }) => {

        await loginPage.goto();

        await expect(loginPage.usernameInput).toBeVisible();

        await expect(loginPage.passwordInput).toBeVisible();

        await expect(loginPage.loginButton).toBeVisible();
    });

    test('should login successfully with valid credentials', async ({
        loginPage,
        productsPage
    }) => {

        await loginPage.goto();

        await loginPage.login(
            'standard_user',
            'secret_sauce'
        );

        await expect(productsPage.pageTitle)
            .toHaveText('Products');

        await expect(productsPage.inventoryItems.first())
            .toBeVisible();
    });

    test('should display an error for invalid credentials', async ({
        loginPage
    }) => {

        await loginPage.goto();

        await loginPage.login(
            'invalid_user',
            'invalid_password'
        );

        await expect(loginPage.errorMessage)
            .toBeVisible();

        await expect(loginPage.errorMessage)
            .toContainText('Username and password do not match');
    });

});
