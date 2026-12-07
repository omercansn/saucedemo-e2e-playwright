import { test, expect } from '../src/fixtures/test.fixture';
import { PRODUCTS } from '../src/data/testData';

test.describe('Shopping Cart Flows', () => {
  test('TC-05: adding a product to cart verifies matching name and price, then removing empties cart', async ({
    authenticatedInventoryPage,
    cartPage,
  }) => {
    const targetProduct = PRODUCTS.BACKPACK;
    let catalogPrice = '';

    await test.step('Add product from catalog and verify cart badge updates', async () => {
      catalogPrice = await authenticatedInventoryPage.getProductPriceText(targetProduct);
      await authenticatedInventoryPage.addProductToCart(targetProduct);
      await expect(authenticatedInventoryPage.cartBadge).toHaveText('1');
    });

    await test.step('Open cart and verify product name and catalog price parity', async () => {
      await authenticatedInventoryPage.openCart();
      await expect(cartPage.page).toHaveURL(/\/cart\.html$/);
      await expect(cartPage.cartItemByName(targetProduct)).toBeVisible();
      await expect(cartPage.cartItemPrice(targetProduct)).toHaveText(catalogPrice);
    });

    await test.step('Remove product and verify cart returns to empty state', async () => {
      await cartPage.removeProduct(targetProduct);
      await expect(cartPage.cartItems).toHaveCount(0);
      await expect(authenticatedInventoryPage.cartBadge).toBeHidden();
    });
  });
});
