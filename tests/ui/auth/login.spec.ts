
import { test, expect } from '@playwright/test';

test.describe('Login functionality', () => {

    test('should display the login page', async ({ page }) => {

        // Navigate to application
        await page.goto('/');

        // Validate page title
        await expect(page).toHaveTitle('Swag Labs');

        // Validate username field
        await expect(
            page.locator('[data-test="username"]')
        ).toBeVisible();

        // Validate password field
        await expect(
            page.locator('[data-test="password"]')
        ).toBeVisible();

        // Validate login button
        await expect(
            page.locator('[data-test="login-button"]')
        ).toBeVisible();

    });

    test('should login successfully with valid credentials', async ({ page }) => {

        await page.goto('/');

        await page.locator('[data-test="username"]')
            .fill('standard_user');

        await page.locator('[data-test="password"]')
            .fill('secret_sauce');

        await page.locator('[data-test="login-button"]')
            .click();

        // Validate successful login
        await expect(page).toHaveURL(/inventory/);

        await expect(
            page.locator('.title')
        ).toHaveText('Products');

    });

});
