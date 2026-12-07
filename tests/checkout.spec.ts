import { test, expect } from '../src/fixtures/test.fixture';
import { ERROR_MESSAGES, PRODUCTS, VALID_CUSTOMER } from '../src/data/testData';

test.describe('Checkout Flows', () => {
  test('TC-06: completing checkout with valid customer details verifies item, price breakdown, and order completion', async ({
    authenticatedInventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    const targetProduct = PRODUCTS.BACKPACK;
    let catalogPriceText = '';
    let expectedItemPrice = 0;

    await test.step('Add product to cart and proceed to checkout', async () => {
      catalogPriceText = await authenticatedInventoryPage.getProductPriceText(targetProduct);
      expectedItemPrice = Number(catalogPriceText.replace('$', ''));

      await authenticatedInventoryPage.addProductToCart(targetProduct);
      await authenticatedInventoryPage.openCart();
      await cartPage.proceedToCheckout();
      await expect(checkoutPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    });

    await test.step('Submit valid customer details on Checkout Step One', async () => {
      await checkoutPage.fillCustomerDetails(VALID_CUSTOMER);
      await checkoutPage.continueToOverview();
      await expect(checkoutPage.page).toHaveURL(/\/checkout-step-two\.html$/);
    });

    await test.step('Verify overview item summary and Subtotal + Tax == Total breakdown', async () => {
      const summaryItem = checkoutPage.summaryItemByName(targetProduct);
      await expect(summaryItem).toBeVisible();
      await expect(summaryItem.getByTestId('inventory-item-price')).toHaveText(catalogPriceText);

      const amounts = await checkoutPage.getOrderAmounts();
      expect(amounts.subtotal).toBe(expectedItemPrice);
      expect(amounts.tax).toBeGreaterThan(0);
      expect(amounts.total).toBe(Number((amounts.subtotal + amounts.tax).toFixed(2)));
    });

    await test.step('Finish checkout and verify order confirmation state', async () => {
      await checkoutPage.finishCheckout();
      await expect(checkoutPage.page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutPage.completeContainer).toBeVisible();
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(authenticatedInventoryPage.cartBadge).toBeHidden();
    });
  });

  test('TC-07: leaving required First Name field empty blocks checkout progression with validation error', async ({
    authenticatedInventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await test.step('Add product to cart and navigate to customer details step', async () => {
      await authenticatedInventoryPage.addProductToCart(PRODUCTS.BIKE_LIGHT);
      await authenticatedInventoryPage.openCart();
      await cartPage.proceedToCheckout();
      await expect(checkoutPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    });

    await test.step('Submit form with empty First Name and verify progression is blocked', async () => {
      await checkoutPage.fillCustomerDetails({
        firstName: '',
        lastName: VALID_CUSTOMER.lastName,
        postalCode: VALID_CUSTOMER.postalCode,
      });
      await checkoutPage.continueToOverview();

      await expect(checkoutPage.page).toHaveURL(/\/checkout-step-one\.html$/);
      await expect(checkoutPage.errorBanner).toBeVisible();
      await expect(checkoutPage.errorBanner).toContainText(ERROR_MESSAGES.FIRST_NAME_REQUIRED);
    });
  });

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
});
