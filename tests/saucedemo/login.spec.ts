import { test, expect } from '../fixtures';

test('standard_user can log in and sees product inventory @smoke', async ({
  loginPage,
  inventoryPage,
  sauceUsers,
}) => {
  await loginPage.open();
  await loginPage.logIn(sauceUsers.standard.username, sauceUsers.standard.password);

  await expect(inventoryPage.productsTitle).toBeVisible();
});

test('locked_out_user sees an error and stays on the login page @regression', async ({
  page,
  loginPage,
  sauceUsers,
}) => {
  await loginPage.open();
  await loginPage.logIn(sauceUsers.lockedOut.username, sauceUsers.lockedOut.password);

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(page).toHaveURL('/');
});