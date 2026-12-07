import { test, expect } from '../src/fixtures/test.fixture';
import { ENV } from '../src/config/env';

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
