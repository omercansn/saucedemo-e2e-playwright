import { Locator, Page } from '@playwright/test';
import { CustomerDetails } from '../data/testData';

export interface OrderAmounts {
  subtotal: number;
  tax: number;
  total: number;
}

export class CheckoutPage {
  readonly page: Page;
  readonly pageTitle: Locator;

  // Step One: Customer Information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorBanner: Locator;

  // Step Two: Checkout Overview
  readonly summaryItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  // Complete: Order Confirmation
  readonly completeContainer: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('title');

    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorBanner = page.getByTestId('error');

    this.summaryItems = page.getByTestId('inventory-item');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeContainer = page.getByTestId('checkout-complete-container');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
  }

  async fillCustomerDetails(details: Partial<CustomerDetails>): Promise<void> {
    if (details.firstName !== undefined) {
      await this.firstNameInput.fill(details.firstName);
    }
    if (details.lastName !== undefined) {
      await this.lastNameInput.fill(details.lastName);
    }
    if (details.postalCode !== undefined) {
      await this.postalCodeInput.fill(details.postalCode);
    }
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  summaryItemByName(productName: string): Locator {
    return this.summaryItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: productName }),
    });
  }

  private parseCurrency(labelText: string): number {
    const match = labelText.match(/\$([0-9]+(?:\.[0-9]{1,2})?)/);
    if (!match) {
      throw new Error(`Unable to parse currency amount from text: "${labelText}"`);
    }
    return Number(match[1]);
  }

  async getOrderAmounts(): Promise<OrderAmounts> {
    const subtotalText = await this.subtotalLabel.innerText();
    const taxText = await this.taxLabel.innerText();
    const totalText = await this.totalLabel.innerText();

    return {
      subtotal: this.parseCurrency(subtotalText),
      tax: this.parseCurrency(taxText),
      total: this.parseCurrency(totalText),
    };
  }

  async finishCheckout(): Promise<void> {
    await this.finishButton.click();
  }
}
