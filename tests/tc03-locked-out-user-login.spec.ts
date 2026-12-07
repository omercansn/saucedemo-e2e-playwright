import { test, expect } from '../src/fixtures/test.fixture';
import { ENV } from '../src/config/env';
import { ERROR_MESSAGES } from '../src/data/testData';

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
