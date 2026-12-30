import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { expect, test } from '@playwright/test';

const root = path.resolve(__dirname, '../..');
const menus = path.join(root, 'MenuInteractivo');

for (const file of fs.readdirSync(menus).filter((f) => f.endsWith('.html'))) {
  test(`menu ${file} opens every card and cites files that exist`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(menus, file)).href);
    await expect(page.locator('.tarjeta').first()).toBeVisible();

    for (const card of await page.locator('button.tarjeta').all()) {
      const title = await card.locator('b').innerText();
      await card.click();
      await expect(page.locator('dialog h2')).toHaveText(title);
      const body = await page.locator('.cuerpo').innerText();
      for (const cited of body.match(/(Front|Back)\/[\w/.]+\w/g) ?? []) {
        expect(fs.existsSync(path.join(root, cited)), `${title}: ${cited}`).toBe(true);
      }
      await page.keyboard.press('Escape');
    }
    for (const href of await page.locator('a.tarjeta').evaluateAll((a) => a.map((x) => x.getAttribute('href')!))) {
      expect(fs.existsSync(path.join(menus, href)), href).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
