import { test as base } from '@playwright/test';
import { InventoryPage } from '../src/pages/inventory.page';
import { LoginPage } from '../src/pages/login.page';

function requiredEnv(name: string): string {
  const value = process.env[`ACTIONS_${name}`] || process.env[name];

  if (!value) {
    throw new Error(
      `Missing required environment variable: ACTIONS_${name} or ${name}`,
    );
  }

  return value;
}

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
    const password = requiredEnv('SAUCE_PASSWORD');

    await use({
      standard: {
        username: requiredEnv('SAUCE_USER'),
        password,
      },
      lockedOut: {
        username: requiredEnv('SAUCE_LOCKED_USER'),
        password,
      },
    });
  },
});

export { expect } from '@playwright/test';