import { test, expect } from '../../../src/fixtures/testFixtures';

import { TestDataManager } from '../../../src/utils/TestDataManager';
import { loginDataSchema } from '../../../src/utils/testDataSchemas';
import { Logger } from '../../../src/utils/Logger';

const testDataManager = new TestDataManager();

const loginData = testDataManager.load('loginData.json', loginDataSchema);

const successfulLoginData = loginData.filter((data) => data.expectedResult === 'success');

const failedLoginData = loginData.filter((data) => data.expectedResult !== 'success');

const objectiveIds: Record<string, string> = {
    'Valid user login': 'TO-AUTH-001',
    'Invalid username': 'TO-AUTH-002',
    'Invalid password': 'TO-AUTH-003',
    'Invalid username and password': 'TO-AUTH-004',
};

function getObjectiveId(scenario: string): string {
    const objectiveId = objectiveIds[scenario];

    if (!objectiveId) {
        throw new Error(`Missing test objective mapping for scenario: ${scenario}`);
    }

    return objectiveId;
}

test.describe(
    'Data-driven login tests',
    {
        tag: ['@regression'],
    },
    () => {
        test.describe('Successful login scenarios', () => {
            for (const data of successfulLoginData) {
                test(
                    data.scenario,
                    {
                        annotation: [
                            { type: 'requirement', description: getObjectiveId(data.scenario) },
                            { type: 'feature', description: 'Authentication' },
                            { type: 'priority', description: 'High' },
                        ],
                    },
                    async ({ loginPage, productsPage }) => {
                        Logger.info('Starting successful login scenario', {
                            scenario: data.scenario,
                            expectedResult: data.expectedResult,
                        });

                        await loginPage.goto();

                        await loginPage.login(data.username, data.password);

                        await expect(productsPage.pageTitle).toHaveText('Products');

                        await expect(productsPage.inventoryItems).toHaveCount(6);

                        Logger.info('Login succeeded', {
                            scenario: data.scenario,
                        });
                    },
                );
            }
        });

        test.describe('Unsuccessful login scenarios', () => {
            for (const data of failedLoginData) {
                test(
                    data.scenario,
                    {
                        annotation: [
                            { type: 'requirement', description: getObjectiveId(data.scenario) },
                            { type: 'feature', description: 'Authentication' },
                            { type: 'priority', description: 'High' },
                        ],
                    },
                    async ({ loginPage }) => {
                        Logger.info('Starting unsuccessful login scenario', {
                            scenario: data.scenario,
                            expectedResult: data.expectedResult,
                        });

                        await loginPage.goto();

                        await loginPage.login(data.username, data.password);

                        await expect(loginPage.errorMessage).toBeVisible();

                        Logger.info('Expected login failure observed', {
                            scenario: data.scenario,
                        });
                    },
                );
            }
        });
    },
);
