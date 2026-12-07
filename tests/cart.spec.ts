import { test, expect } from '../src/fixtures/test.fixture';
import { PRODUCTS } from '../src/data/testData';

test.describe('Shopping Cart Flows', () => {
  test('TC-05: adding a product to cart verifies matching name and price, then removing empties cart', async ({
    authenticatedInventoryPage,
    cartPage,
  }) => {
    const targetProduct = PRODUCTS.BACKPACK;
    const catalogPrice = await authenticatedInventoryPage.getProductPriceText(targetProduct);

    await authenticatedInventoryPage.addProductToCart(targetProduct);
    await expect(authenticatedInventoryPage.cartBadge).toHaveText('1');

    await authenticatedInventoryPage.openCart();
    await expect(cartPage.page).toHaveURL(/\/cart\.html$/);
    await expect(cartPage.cartItemByName(targetProduct)).toBeVisible();
    await expect(cartPage.cartItemPrice(targetProduct)).toHaveText(catalogPrice);

    await cartPage.removeProduct(targetProduct);
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(authenticatedInventoryPage.cartBadge).toBeHidden();
  });
});
