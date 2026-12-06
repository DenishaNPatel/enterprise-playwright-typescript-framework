
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {

    readonly pageTitle: Locator;
    readonly cartItems: Locator;
    readonly itemNames: Locator;
    readonly checkoutButton: Locator;
    readonly continueShoppingButton: Locator;

    constructor(page: Page) {
        super(page);

        this.pageTitle = page.locator('[data-test="title"]');

        this.cartItems = page.locator('.cart_item');

        this.itemNames = page.locator(
            '.cart_item .inventory_item_name'
        );

        this.checkoutButton = page.locator(
            '[data-test="checkout"]'
        );

        this.continueShoppingButton = page.locator(
            '[data-test="continue-shopping"]'
        );
    }

    /**
     * Remove a product from the shopping cart.
     */
    async removeProduct(productId: string): Promise<void> {

        const removeButton = this.page.locator(
            `[data-test="remove-${productId}"]`
        );

        await removeButton.click();
    }

    /**
     * Return the number of products in the cart.
     */
    async getCartItemCount(): Promise<number> {
        return await this.cartItems.count();
    }

    /**
     * Continue shopping.
     */
    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
    }

    /**
     * Proceed to checkout.
     */
    async checkout(): Promise<void> {
        await this.checkoutButton.click();
    }
}
