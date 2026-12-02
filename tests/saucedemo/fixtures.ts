import { test as base } from '@playwright/test';
import { loadEnv } from '../src/core/env';
import { InventoryPage } from '../src/pages/inventory.page';
import { LoginPage } from '../src/pages/login.page';

const config = loadEnv();

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  sauceUsers: {
    standard: { username: string; password: string };
    lockedOut: { username: string; password: string };
  };
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  sauceUsers: async ({}, use) => {
    await use({
      standard: {
        username: config.sauceUser,
        password: config.saucePassword,
      },
      lockedOut: {
        username: config.sauceLockedUser,
        password: config.saucePassword,
      },
    });
  },
});

export { expect } from '@playwright/test';