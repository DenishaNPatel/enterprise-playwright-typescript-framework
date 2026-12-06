
import { test, expect } from '../../../src/fixtures/testFixtures';

test.describe('Shopping cart functionality', () => {

    test.beforeEach(async ({
        loginPage,
        productsPage
    }) => {

        await loginPage.goto();

        await loginPage.login(
            'standard_user',
            'secret_sauce'
        );

        await productsPage.addProductToCart(
            'sauce-labs-backpack'
        );

        await productsPage.openCart();
    });

    test('should display the added product in cart', async ({
        cartPage
    }) => {

        await expect(cartPage.itemNames)
            .toContainText('Sauce Labs Backpack');

        await expect(cartPage.cartItems)
            .toHaveCount(1);
    });

    test('should remove a product from cart', async ({
        cartPage
    }) => {

        await cartPage.removeProduct(
            'sauce-labs-backpack'
        );

        await expect(cartPage.cartItems)
            .toHaveCount(0);
    });

    test('should navigate to checkout', async ({
        cartPage,
        page
    }) => {

        await cartPage.checkout();

        await expect(page)
            .toHaveURL(/checkout-step-one/);
    });

});
