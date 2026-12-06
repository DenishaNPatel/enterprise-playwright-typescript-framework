
import { expect, Locator, Page } from '@playwright/test';

export class WaitUtils {

    private static readonly DEFAULT_TIMEOUT = 10000;

    static async waitForVisible(
        locator: Locator,
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await locator.waitFor({
            state: 'visible',
            timeout,
        });
    }

    static async waitForHidden(
        locator: Locator,
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await locator.waitFor({
            state: 'hidden',
            timeout,
        });
    }

    static async waitForAttached(
        locator: Locator,
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await locator.waitFor({
            state: 'attached',
            timeout,
        });
    }

    static async waitForEnabled(
        locator: Locator,
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await expect(locator).toBeEnabled({ timeout });
    }

    static async waitForUrl(
        page: Page,
        url: RegExp,
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await page.waitForURL(url, { timeout });
    }

    static async waitForLoadState(
        page: Page,
        state: 'domcontentloaded' | 'load' | 'networkidle' = 'domcontentloaded',
        timeout = WaitUtils.DEFAULT_TIMEOUT
    ): Promise<void> {

        await page.waitForLoadState(state, { timeout });
    }
}
