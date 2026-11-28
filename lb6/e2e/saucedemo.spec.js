import { test, expect } from '@playwright/test';

async function signIn(page, password) {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill(password);
    await page.getByTestId('login-button').click();
}

test('TC-01: Успішна авторизація', async ({ page }) => {
    await page.goto('/');
    await signIn(page, 'secret_sauce');

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
});

test('TC-02: Авторизація з неправильним паролем', async ({ page }) => {
    await page.goto('/');
    await signIn(page, 'wrong_password');

    const errorMessage = page.getByTestId('error');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Username and password do not match');
});

test('TC-03: Додавання товару до кошика', async ({ page }) => {
    await page.goto('/');
    await signIn(page, 'secret_sauce');

    await page.getByTestId('add-to-cart-sauce-labs-bolt-t-shirt').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');

    await page.locator('.shopping_cart_link').click();
    await expect(page.getByText('Sauce Labs Bolt T-Shirt', { exact: true })).toBeVisible();
});
