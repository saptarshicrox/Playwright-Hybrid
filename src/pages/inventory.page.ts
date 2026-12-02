import type { Locator, Page } from '@playwright/test';

export class InventoryPage {
  readonly productsTitle: Locator;

  constructor(page: Page) {
    this.productsTitle = page.getByText('Products', { exact: true });
  }
}