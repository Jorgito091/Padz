import { expect, test } from '@playwright/test';
import { newBoard, openAs, enterBoard, PASSWORD } from './helpers';

test('logs in with email and password', async ({ page }) => {
  const { ana } = await newBoard();
  await page.goto('/login');
  await page.locator('input[type=email]').fill(ana.email);
  await page.locator('input[type=password]').fill(PASSWORD);
  await page.locator('button[type=submit]').click();
  await expect(page.getByRole('heading', { name: 'Tus Tableros' })).toBeVisible();
});

test('renews the session when the access token stops working', async ({ browser }) => {
  const { ana } = await newBoard();
  const page = await openAs(browser, { ...ana, accessToken: 'expired' });
  await enterBoard(page);
  expect(await page.evaluate(() => localStorage.getItem('padz_token'))).not.toBe('expired');
});

test('returns to login when the session is not valid', async ({ browser }) => {
  const { ana } = await newBoard();
  const page = await openAs(browser, { ...ana, accessToken: 'bad', refreshToken: 'bad' });
  await page.waitForURL('**/login');
});

test('dark mode is readable and the profile saves without a picture', async ({ browser }) => {
  const { ana } = await newBoard();
  const page = await openAs(browser, ana, { colorScheme: 'dark' });
  await expect(page.getByRole('heading', { name: 'Tus Tableros' })).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.getByTitle('Configuración de usuario').click();
  await page.locator('form input').first().fill('Ana N');
  await page.getByRole('button', { name: 'Guardar Cambios' }).click();
  await expect(page.getByText('Ana N')).toBeVisible();
});
