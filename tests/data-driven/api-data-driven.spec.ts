import { test, expect } from '../../src/fixtures/testFixtures';

import { TestDataManager } from '../../src/utils/TestDataManager';
import { TestDataProvider } from '../../src/utils/TestDataProvider';
import { apiUserPayloadSchema } from '../../src/utils/testDataSchemas';

const manager = new TestDataManager();

const dataset = manager.load('api/userPayloads.csv', apiUserPayloadSchema);

const provider = new TestDataProvider(dataset);

test.describe('Data-driven API-to-Database validation', () => {
    for (const data of provider.all()) {
        test(data.scenario, async ({ request, localApiServer }) => {
            const response = await request.post(`${localApiServer.baseUrl}/api/users`, {
                data: {
                    name: data.name,
                    email: data.email,
                    role: data.role,
                },
            });

            expect(response.status()).toBe(data.expectedStatus);

            if (data.expectedStatus === 201) {
                const user = await response.json();

                expect(user).toMatchObject({
                    name: data.name,
                    email: data.email,
                    role: data.role,
                });

                expect(user.id).toBeGreaterThan(0);
            } else {
                const body = await response.json();

                expect(body.error).toBe('Invalid user payload.');
            }
        });
    }
});
