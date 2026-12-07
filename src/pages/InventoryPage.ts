import { Locator, Page } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly inventoryList: Locator;
  readonly inventoryItems: Locator;
  readonly itemPrices: Locator;
  readonly sortDropdown: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('title');
    this.inventoryList = page.getByTestId('inventory-list');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  /**
   * Returns the scoped product card locator matching an exact product title.
   */
  productCardByName(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: productName }),
    });
  }

  async getProductPriceText(productName: string): Promise<string> {
    const priceText = await this.productCardByName(productName)
      .getByTestId('inventory-item-price')
      .innerText();
    return priceText.trim();
  }

  async addProductToCart(productName: string): Promise<void> {
    const card = this.productCardByName(productName);
    await card.locator('button[data-test^="add-to-cart-"]').click();
  }

  async sortBy(option: SortOption): Promise<void> {
    // Sort dropdown uses standard <option value="lohi"> values, so selection is language-independent
    await this.sortDropdown.selectOption(option);
  }

  /**
   * Reads all currently displayed product prices in DOM order as numeric values (e.g. "$7.99" -> 7.99).
   */
  async getDisplayedPrices(): Promise<number[]> {
    const rawPrices = await this.itemPrices.allInnerTexts();
    return rawPrices.map((text) => Number(text.replace('$', '').trim()));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
