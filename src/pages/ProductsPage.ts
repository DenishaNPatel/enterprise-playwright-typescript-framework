
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {

    readonly pageTitle: Locator;
    readonly inventoryItems: Locator;
    readonly cartIcon: Locator;
    readonly cartBadge: Locator;

    constructor(page: Page) {
        super(page);

        this.pageTitle = page.locator('[data-test="title"]');
        this.inventoryItems = page.locator('.inventory_item');
        this.cartIcon = page.locator('[data-test="shopping-cart-link"]');
        this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    }

    /**
     * Add a product to the cart using its SauceDemo product ID.
     * Example: sauce-labs-backpack
     */
    async addProductToCart(productId: string): Promise<void> {

        const addButton = this.page.locator(
            `[data-test="add-to-cart-${productId}"]`
        );

        await addButton.click();
    }

    /**
     * Remove a product from the cart while on the products page.
     */
    async removeProductFromCart(productId: string): Promise<void> {

        const removeButton = this.page.locator(
            `[data-test="remove-${productId}"]`
        );

        await removeButton.click();
    }

    /**
     * Navigate to shopping cart.
     */
    async openCart(): Promise<void> {
        await this.cartIcon.click();
    }

    /**
     * Return the number of products displayed in the cart badge.
     */
    async getCartItemCount(): Promise<number> {

        const count = await this.cartBadge.textContent();

        return Number(count ?? 0);
    }

    /**
     * Return the number of products displayed on the inventory page.
     */
    async getProductCount(): Promise<number> {
        return await this.inventoryItems.count();
    }
}
