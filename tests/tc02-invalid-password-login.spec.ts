import { test, expect } from '../src/fixtures/test.fixture';
import { ENV } from '../src/config/env';
import { ERROR_MESSAGES, INVALID_AUTH } from '../src/data/testData';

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
