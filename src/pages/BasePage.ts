
import { Page } from '@playwright/test';

export class BasePage {

    constructor(protected readonly page: Page) {}

    /**
     * Navigate to a relative or absolute URL.
     * Relative URLs use baseURL from playwright.config.ts.
     */
    async goto(path: string = '/'): Promise<void> {
        await this.page.goto(path);
    }

    /**
     * Wait for the browser to reach a URL matching the pattern.
     */
    async waitForUrl(url: RegExp): Promise<void> {
        await this.page.waitForURL(url);
    }

    /**
     * Return the current page title.
     */
    async getPageTitle(): Promise<string> {
        return await this.page.title();
    }

    /**
     * Return the current page URL.
     */
    getCurrentUrl(): string {
        return this.page.url();
    }
}
