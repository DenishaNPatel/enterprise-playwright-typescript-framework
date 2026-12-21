import { test, expect } from '../../src/fixtures/testFixtures';

import { TestDataManager } from '../../src/utils/TestDataManager';
import { TestDataProvider } from '../../src/utils/TestDataProvider';
import {
    loginDataSchema,
    apiUserPayloadSchema,
    databaseBoundarySchema,
} from '../../src/utils/testDataSchemas';

test.describe('TestDataManager - Data Loading', () => {
    const manager = new TestDataManager();

    test('should load and validate existing JSON login data', () => {
        const data = manager.load('loginData.json', loginDataSchema);

        expect(data).toHaveLength(4);
        expect(data[0].scenario).toBe('Valid user login');
    });

    test('should load and validate database boundary JSON data', () => {
        const data = manager.load('database/boundaryScenarios.json', databaseBoundarySchema);

        expect(data).toHaveLength(4);
    });

    test('should load and validate CSV API payload data', () => {
        const data = manager.load('api/userPayloads.csv', apiUserPayloadSchema);

        expect(data).toHaveLength(4);
        expect(data[0].expectedStatus).toBe(201);
        expect(typeof data[0].expectedStatus).toBe('number');
    });

    test('should reject paths outside the test-data directory', () => {
        expect(() => manager.load('../package.json', loginDataSchema)).toThrow(
            'Invalid test-data file path.',
        );
    });

    test('should reject unsupported file extensions', () => {
        expect(() => manager.load('loginData.txt', loginDataSchema)).toThrow(
            'Only JSON and CSV test-data files are supported.',
        );
    });
});

test.describe('TestDataProvider - Dataset Operations', () => {
    const manager = new TestDataManager();
    const loginData = manager.load('loginData.json', loginDataSchema);
    const provider = new TestDataProvider(loginData);

    test('should return the complete dataset', () => {
        expect(provider.all()).toHaveLength(4);
    });

    test('should filter successful login scenarios', () => {
        const successful = provider.filter((item) => item.expectedResult === 'success');

        expect(successful).toHaveLength(1);
    });

    test('should find a scenario by its name', () => {
        const scenario = provider.find((item) => item.scenario === 'Invalid password');

        expect(scenario?.expectedResult).toBe('failure');
    });

    test('should group scenarios by expected result', () => {
        const groups = provider.groupBy((item) => item.expectedResult);

        expect(groups.get('success')).toHaveLength(1);
        expect(groups.get('failure')).toHaveLength(3);
    });

    test('should report dataset count', () => {
        expect(provider.count()).toBe(4);
    });
});
