import { test, expect } from '../../../src/fixtures/testFixtures';

test.describe('Login functionality', () => {
    test(
        'should display the login page',
        {
            annotation: [
                { type: 'requirement', description: 'TO-AUTH-005' },
                { type: 'feature', description: 'Authentication' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ loginPage }) => {
            await loginPage.goto();

            await expect(loginPage.usernameInput).toBeVisible();

            await expect(loginPage.passwordInput).toBeVisible();

            await expect(loginPage.loginButton).toBeVisible();
        },
    );

    test(
        'should login successfully with valid credentials',
        {
            annotation: [
                { type: 'requirement', description: 'TO-AUTH-001' },
                { type: 'feature', description: 'Authentication' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ loginPage, productsPage }) => {
            await loginPage.goto();

            await loginPage.login('standard_user', 'secret_sauce');

            await expect(productsPage.pageTitle).toHaveText('Products');

            await expect(productsPage.inventoryItems.first()).toBeVisible();
        },
    );

    test(
        'should display an error for invalid credentials',
        {
            annotation: [
                { type: 'requirement', description: 'TO-AUTH-004' },
                { type: 'feature', description: 'Authentication' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ loginPage }) => {
            await loginPage.goto();

            await loginPage.login('invalid_user', 'invalid_password');

            await expect(loginPage.errorMessage).toBeVisible();

            await expect(loginPage.errorMessage).toContainText(
                'Username and password do not match',
            );
        },
    );
});
