import { test, expect } from '../../../src/fixtures/testFixtures';

import { ScreenshotUtils } from '../../../src/utils/ScreenshotUtils';
import { WaitUtils } from '../../../src/utils/WaitUtils';
import { Logger } from '../../../src/utils/Logger';

test(
    'capture product page evidence',
    {
        annotation: [
            { type: 'requirement', description: 'TO-UI-004' },
            { type: 'feature', description: 'Product Evidence' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    async ({ loginPage, productsPage, page }, testInfo) => {
        try {
            await loginPage.goto();

            await loginPage.login('standard_user', 'secret_sauce');

            await WaitUtils.waitForVisible(productsPage.pageTitle);

            await expect(productsPage.pageTitle).toHaveText('Products');

            await ScreenshotUtils.capture(page, testInfo, 'products-page');

            Logger.info('Product page validation completed');
        } catch (error) {
            Logger.error('Product page validation failed', error);

            await ScreenshotUtils.capture(page, testInfo, 'product-page-failure');

            throw error;
        }
    },
);
