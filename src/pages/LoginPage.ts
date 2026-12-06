
import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {

    // Locators
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;

    constructor(page: import('@playwright/test').Page) {
        super(page);

        this.usernameInput = page.locator('[data-test="username"]');
        this.passwordInput = page.locator('[data-test="password"]');
        this.loginButton = page.locator('[data-test="login-button"]');
        this.errorMessage = page.locator('[data-test="error"]');
    }

    /**
     * Login using the provided credentials.
     */
    async login(username: string, password: string): Promise<void> {

        await this.usernameInput.fill(username);

        await this.passwordInput.fill(password);

        await this.loginButton.click();
    }

    /**
     * Return the login error message.
     */
    async getErrorMessage(): Promise<string> {
        return (await this.errorMessage.textContent())?.trim() ?? '';
    }

    /**
     * Check whether the login error is visible.
     */
    async isErrorVisible(): Promise<boolean> {
        return await this.errorMessage.isVisible();
    }
}
