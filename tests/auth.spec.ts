import { test, expect } from '../src/fixtures/test.fixture';
import { ENV } from '../src/config/env';
import { ERROR_MESSAGES, INVALID_AUTH } from '../src/data/testData';

test.describe('Authentication Flows', () => {
  test('TC-01: successful login with valid standard user displays the product list', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.STANDARD_USER, ENV.PASSWORD);

    await expect(inventoryPage.page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(inventoryPage.inventoryList).toBeVisible();

    const productCount = await inventoryPage.inventoryItems.count();
    expect(productCount).toBeGreaterThan(0);
  });

  test('TC-02: login with invalid password displays error banner and blocks access', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.STANDARD_USER, INVALID_AUTH.WRONG_PASSWORD);

    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(ERROR_MESSAGES.INVALID_CREDENTIALS);
    await expect(inventoryPage.inventoryList).toBeHidden();
  });

  test('TC-03: login with locked-out demo user displays locked account error state', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.LOCKED_OUT_USER, ENV.PASSWORD);

    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(ERROR_MESSAGES.LOCKED_OUT_USER);
    await expect(inventoryPage.inventoryList).toBeHidden();
  });
});
