import { UniqueDataGenerator } from './UniqueDataGenerator';

export interface TestUser {
    name: string;
    email: string;
    role: string;
}

export interface TestProduct {
    name: string;
    sku: string;
    price: number;
}

export class TestDataFactory {
    createUser(overrides: Partial<TestUser> = {}): TestUser {
        return {
            name: `QA User ${UniqueDataGenerator.uniqueId()}`,
            email: UniqueDataGenerator.uniqueEmail(),
            role: 'tester',
            ...overrides,
        };
    }

    createUsers(count: number, overrides: Partial<TestUser> = {}): TestUser[] {
        this.validateCount(count);

        return Array.from({ length: count }, () => this.createUser(overrides));
    }

    createProduct(overrides: Partial<TestProduct> = {}): TestProduct {
        return {
            name: `QA Product ${UniqueDataGenerator.uniqueId()}`,
            sku: UniqueDataGenerator.uniqueId('SKU'),
            price: 100,
            ...overrides,
        };
    }

    createProducts(count: number, overrides: Partial<TestProduct> = {}): TestProduct[] {
        this.validateCount(count);

        return Array.from({ length: count }, () => this.createProduct(overrides));
    }

    private validateCount(count: number): void {
        if (!Number.isSafeInteger(count) || count < 1 || count > 1000) {
            throw new Error('Test data count must be an integer between 1 and 1000.');
        }
    }
}
