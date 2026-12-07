import { test, expect } from '../src/fixtures/test.fixture';

test.describe('Product Inventory Flows', () => {
  test('TC-04: sorting products by ascending price orders items from lowest to highest price', async ({
    authenticatedInventoryPage,
  }) => {
    await authenticatedInventoryPage.sortBy('lohi');

    const displayedPrices = await authenticatedInventoryPage.getDisplayedPrices();
    expect(displayedPrices.length).toBeGreaterThan(1);

    const expectedAscendingOrder = [...displayedPrices].sort((a, b) => a - b);
    expect(displayedPrices).toEqual(expectedAscendingOrder);
    expect(displayedPrices[0]).toBeLessThan(displayedPrices[displayedPrices.length - 1]);
  });
});
