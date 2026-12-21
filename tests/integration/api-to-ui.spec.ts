import { test, expect } from '../../src/fixtures/testFixtures';
import { configManager } from '../../src/config/ConfigManager';
import { postSchema } from '../../src/api/schemas/post.schema';
import { schemaValidator } from '../../src/api/utils/SchemaValidator';
import { Post } from '../../src/api/types/Post';

test.describe('API to UI integration', () => {
    test(
        'should validate API data before completing a UI login workflow',
        {
            annotation: [
                { type: 'requirement', description: 'TO-INT-001' },
                { type: 'feature', description: 'API-to-UI Integration' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ page, postsApi }) => {
            // Step 1: API precondition
            const apiResponse = await postsApi.getById(1);

            expect(apiResponse.status).toBe(200);

            schemaValidator.assertValid<Post>(postSchema, apiResponse.data);

            // Step 2: Use API response as test context
            const apiPostId = apiResponse.data.id;

            expect(apiPostId).toBeGreaterThan(0);

            // Step 3: Execute the UI workflow
            await page.goto('/');

            await page.locator('[data-test="username"]').fill(configManager.get('username'));

            await page.locator('[data-test="password"]').fill(configManager.get('password'));

            await page.locator('[data-test="login-button"]').click();

            // Step 4: Verify UI outcome
            await expect(page.locator('[data-test="title"]')).toHaveText('Products');
        },
    );
});
