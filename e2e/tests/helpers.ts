import { randomUUID } from 'crypto';
import { expect, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';

const API = 'http://localhost:4000/api';
export const PASSWORD = 'Abc!1234';

export async function api(method: string, path: string, body?: object | null, token?: string) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : undefined;
}

export interface User { email: string; accessToken: string; refreshToken: string; user: { id: string } }

async function newUser(name: string): Promise<User> {
  const email = `${randomUUID()}@example.com`;
  return { email, ...(await api('POST', '/auth/register', { name, email, password: PASSWORD })) };
}

/** Ana owns the board, Beto is a member and Vera a viewer. "Por hacer" has three cards; "Vacia" has none. */
export async function newBoard() {
  const [ana, beto, vera] = await Promise.all([newUser('Ana'), newUser('Beto'), newUser('Vera')]);
  const token = ana.accessToken;
  const board = await api('POST', '/boards', { title: 'Proyecto', bgColor: '#0ea5e9' }, token);
  const list = await api('POST', '/lists', { title: 'Por hacer', boardId: board.id }, token);
  await api('POST', '/lists', { title: 'Vacia', boardId: board.id }, token);
  const cards: { id: string }[] = [];
  for (const title of ['Uno', 'Dos', 'Tres']) {
    cards.push(await api('POST', '/cards', { title, listId: list.id }, token));
  }
  await api('POST', '/members', { boardId: board.id, email: beto.email }, token);
  await api('POST', '/members', { boardId: board.id, email: vera.email, role: 'VIEWER' }, token);

  const getCard = async (id: string) => {
    const full = await api('GET', `/boards/${board.id}`, null, token);
    return full.lists.flatMap((l: { cards: { id: string }[] }) => l.cards).find((c: { id: string }) => c.id === id);
  };
  return { ana, beto, vera, board, cards, getCard };
}

/** Opens the app in its own browser session, already logged in as the given user. */
export async function openAs(browser: Browser, user: User, options: BrowserContextOptions = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/login');
  await page.evaluate((u) => {
    localStorage.setItem('padz_token', u.accessToken);
    localStorage.setItem('padz_refresh_token', u.refreshToken);
    localStorage.setItem('padz_user', JSON.stringify(u.user));
  }, user);
  await page.goto('/');
  return page;
}

export async function enterBoard(page: Page) {
  await page.getByText('Proyecto', { exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Por hacer' })).toBeVisible();
}

/** Card titles of each list, for example "Dos,Tres|Uno". */
export const columns = (page: Page) => page.evaluate(() =>
  [...document.querySelectorAll('h3')]
    .filter((h) => ['Por hacer', 'Vacia'].includes(h.textContent ?? ''))
    .map((h) => [...h.parentElement!.parentElement!.querySelectorAll('*')]
      .filter((e) => e.childElementCount === 0 && ['Uno', 'Dos', 'Tres'].includes(e.textContent ?? ''))
      .map((e) => e.textContent).join())
    .join('|'));

export async function drag(page: Page, title: string, to: { x: number; y: number }) {
  const box = (await page.getByText(title, { exact: true }).boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + 30, box.y + 20, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 15 });
  await page.waitForTimeout(300); // lets the drop animation settle
  await page.mouse.up();
}
