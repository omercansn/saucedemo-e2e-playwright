import { test, expect } from '../src/fixtures/test.fixture';
import { PRODUCTS, VALID_CUSTOMER } from '../src/data/testData';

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
