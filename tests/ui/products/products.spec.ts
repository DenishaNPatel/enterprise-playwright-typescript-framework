import { test, expect } from '../../../src/fixtures/testFixtures';

test.describe('Product functionality', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();

        await loginPage.login('standard_user', 'secret_sauce');
    });

    test(
        'should display products after login',
        {
            annotation: [
                { type: 'requirement', description: 'TO-UI-001' },
                { type: 'feature', description: 'Product Management' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ productsPage }) => {
            await expect(productsPage.pageTitle).toHaveText('Products');

            await expect(productsPage.inventoryItems).toHaveCount(6);
        },
    );

    test(
        'should add a product to cart',
        {
            annotation: [
                { type: 'requirement', description: 'TO-UI-002' },
                { type: 'feature', description: 'Product Management' },
                { type: 'priority', description: 'High' },
            ],
        },
        async ({ productsPage }) => {
            await productsPage.addProductToCart('sauce-labs-backpack');

            await expect(productsPage.cartBadge).toHaveText('1');
        },
    );

    test(
        'should navigate to shopping cart',
        {
            annotation: [
                { type: 'requirement', description: 'TO-UI-003' },
                { type: 'feature', description: 'Product Management' },
                { type: 'priority', description: 'Medium' },
            ],
        },
        async ({ productsPage, cartPage }) => {
            await productsPage.addProductToCart('sauce-labs-backpack');

            await productsPage.openCart();

            await expect(cartPage.pageTitle).toHaveText('Your Cart');

            await expect(cartPage.itemNames).toContainText('Sauce Labs Backpack');
        },
    );
});
