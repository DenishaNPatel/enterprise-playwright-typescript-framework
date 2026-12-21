import { test, expect } from '../../src/fixtures/testFixtures';

import { EnvironmentTestDataManager } from '../../src/utils/test-data/EnvironmentTestDataManager';
import { environmentMetadataSchema } from '../../src/utils/testDataSchemas';

test.describe('EnvironmentTestDataManager', () => {
    test('should load QA-specific metadata', async () => {
        const manager = new EnvironmentTestDataManager('qa');

        const metadata = manager.load('environmentMetadata.json', environmentMetadataSchema);

        expect(metadata.environment).toBe('qa');
        expect(metadata.allowGeneratedTestData).toBe(true);
    });

    test('should load staging-specific metadata', async () => {
        const manager = new EnvironmentTestDataManager('staging');

        const metadata = manager.load('environmentMetadata.json', environmentMetadataSchema);

        expect(metadata.environment).toBe('staging');
    });

    test('should load production metadata as read-only', async () => {
        const manager = new EnvironmentTestDataManager('production');

        const metadata = manager.load('environmentMetadata.json', environmentMetadataSchema);

        expect(metadata.dataClassification).toBe('read-only');
        expect(metadata.allowGeneratedTestData).toBe(false);

        expect(() => manager.assertMutationAllowed()).toThrow(
            'Test-data mutation is prohibited in production.',
        );
    });
});
