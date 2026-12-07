import { test as base, expect } from '@playwright/test';
import { ENV } from '../config/env';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

type AppFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /**
   * Provides an authenticated InventoryPage inside a fresh, isolated BrowserContext
   * and verifies that the shopping cart starts completely empty.
   */
  authenticatedInventoryPage: InventoryPage;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  authenticatedInventoryPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(ENV.STANDARD_USER, ENV.PASSWORD);

    // State-based waiting: ensure inventory is rendered and cart starts completely empty
    await expect(inventoryPage.inventoryList).toBeVisible();
    await expect(inventoryPage.cartBadge).toBeHidden();

    await use(inventoryPage);
  },
});

export { expect };
