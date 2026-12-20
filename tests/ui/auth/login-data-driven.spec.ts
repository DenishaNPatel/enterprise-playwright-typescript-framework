import { test, expect } from '../../../src/fixtures/testFixtures';

import { TestDataManager } from '../../../src/utils/TestDataManager';
import { loginDataSchema } from '../../../src/utils/testDataSchemas';
import { Logger } from '../../../src/utils/Logger';

const testDataManager = new TestDataManager();

const loginData = testDataManager.load(
    'loginData.json',
    loginDataSchema
);

test.describe('Data-driven login tests', {
    tag: ['@regression']
}, () => {

    for (const data of loginData) {

        test(data.scenario, async ({
            loginPage,
            productsPage,
        }) => {

            Logger.info('Starting login scenario', {
                scenario: data.scenario,
                expectedResult: data.expectedResult,
            });

            await loginPage.goto();

            await loginPage.login(
                data.username,
                data.password
            );

            if (data.expectedResult === 'success') {

                await expect(productsPage.pageTitle)
                    .toHaveText('Products');

                await expect(productsPage.inventoryItems)
                    .toHaveCount(6);

                Logger.info('Login succeeded', {
                    scenario: data.scenario,
                });

            } else {

                await expect(loginPage.errorMessage)
                    .toBeVisible();

                Logger.info('Expected login failure observed', {
                    scenario: data.scenario,
                });
            }
        });
    }
});