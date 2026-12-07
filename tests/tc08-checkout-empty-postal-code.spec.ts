import { test, expect } from '../src/fixtures/test.fixture';
import { ERROR_MESSAGES, PRODUCTS, VALID_CUSTOMER } from '../src/data/testData';

test('TC-08: leaving required Postal Code field empty blocks checkout progression with validation error', async ({
  authenticatedInventoryPage,
  cartPage,
  checkoutPage,
}) => {
  await test.step('Add product to cart and navigate to customer details step', async () => {
    await authenticatedInventoryPage.addProductToCart(PRODUCTS.BOLT_TSHIRT);
    await authenticatedInventoryPage.openCart();
    await cartPage.proceedToCheckout();
    await expect(checkoutPage.page).toHaveURL(/\/checkout-step-one\.html$/);
  });

  await test.step('Submit form with empty Postal Code and verify progression is blocked', async () => {
    await checkoutPage.fillCustomerDetails({
      firstName: VALID_CUSTOMER.firstName,
      lastName: VALID_CUSTOMER.lastName,
      postalCode: '',
    });
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkoutPage.errorBanner).toBeVisible();
    await expect(checkoutPage.errorBanner).toContainText(ERROR_MESSAGES.POSTAL_CODE_REQUIRED);
  });
});
