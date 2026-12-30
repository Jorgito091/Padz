import { expect, test } from '@playwright/test';
import { api, columns, drag, enterBoard, newBoard, openAs } from './helpers';

test('moving cards is saved and other people see it live', async ({ browser }) => {
  const { ana, beto } = await newBoard();
  const [a, b] = await Promise.all([openAs(browser, ana), openAs(browser, beto)]);
  await Promise.all([enterBoard(a), enterBoard(b)]);
  await expect.poll(() => columns(a)).toBe('Uno,Dos,Tres|');

  const empty = (await a.getByRole('heading', { name: 'Vacia' }).boundingBox())!;
  await drag(a, 'Uno', { x: empty.x + 60, y: empty.y + 60 });
  await expect.poll(() => columns(a)).toBe('Dos,Tres|Uno');
  await expect.poll(() => columns(b)).toBe('Dos,Tres|Uno');

  const last = (await a.getByText('Tres', { exact: true }).boundingBox())!;
  await drag(a, 'Dos', { x: last.x + 30, y: last.y + 25 });
  await expect.poll(() => columns(b)).toBe('Tres,Dos|Uno');

  await a.reload();
  await enterBoard(a);
  await expect.poll(() => columns(a)).toBe('Tres,Dos|Uno');
});

test('the card detail saves each field and keeps what is being typed', async ({ browser }) => {
  const { ana, beto, cards, getCard } = await newBoard();
  const id = cards[0].id;
  const page = await openAs(browser, ana);
  await enterBoard(page);
  await page.getByText('Uno', { exact: true }).click();
  const description = page.getByPlaceholder('Añade una descripción');

  await page.locator('input[type=datetime-local]').fill('2027-03-04T10:30');
  await description.click();
  await expect.poll(async () => new Date((await getCard(id)).dueDate).getTime())
    .toBe(new Date('2027-03-04T10:30').getTime());

  await description.fill('borrador');
  await api('PUT', `/cards/${id}`, { title: 'Uno B' }, beto.accessToken);
  await expect(page.getByPlaceholder('Título de la tarjeta')).toHaveValue('Uno B');
  await expect(description).toHaveValue('borrador');

  await page.getByRole('switch').click();
  await expect.poll(async () => {
    const card = await getCard(id);
    return [card.isDone, card.description];
  }).toEqual([true, 'borrador']);

  await page.getByRole('button', { name: 'Miembros', exact: true }).click();
  const owner = page.locator('.cursor-pointer', { hasText: 'Ana' }).last();
  await owner.click();
  await expect.poll(async () => (await getCard(id)).assignees.length).toBe(1);
  await owner.click();
  await expect.poll(async () => (await getCard(id)).assignees.length).toBe(0);
});

test('viewers do not see actions they cannot use', async ({ browser }) => {
  const { vera } = await newBoard();
  const page = await openAs(browser, vera);
  await enterBoard(page);
  await expect(page.getByText('Uno', { exact: true })).toBeVisible();
  await expect(page.getByText('Añadir tarjeta')).toHaveCount(0);
  await expect(page.getByText('Ajustes')).toHaveCount(0);
  await page.getByText('Uno', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Detalles de Tarjeta' })).toBeVisible();
  await expect(page.getByText('Eliminar Tarjeta')).toHaveCount(0);
});

test('adding a card shows it once and canceling a list creates nothing', async ({ browser }) => {
  const { ana, board } = await newBoard();
  const page = await openAs(browser, ana);
  await enterBoard(page);
  await page.getByText('Añadir lista').click();
  await page.getByPlaceholder('Nombre de la lista').fill('NoCrear');
  await page.locator('form button[type=button]').click();

  await page.getByText('Añadir tarjeta').first().click();
  await page.getByPlaceholder('¿Qué hay que hacer?').fill('Nueva');
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(page.getByText('Nueva', { exact: true })).toBeVisible();
  await page.waitForTimeout(700); // a duplicate would arrive with the live update
  await expect(page.getByText('Nueva', { exact: true })).toHaveCount(1);

  const { lists } = await api('GET', `/boards/${board.id}`, null, ana.accessToken);
  expect(lists.map((l: { title: string }) => l.title)).toEqual(['Por hacer', 'Vacia']);
});

test('a search result opens its card', async ({ browser }) => {
  const { ana } = await newBoard();
  const page = await openAs(browser, ana);
  await page.getByTitle('Búsqueda avanzada').click();
  await page.getByPlaceholder('Texto libre').fill('Dos');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByText('Resultados: 1')).toBeVisible();
  await page.getByText('Proyecto · Lista').click();
  await expect(page.getByPlaceholder('Título de la tarjeta')).toHaveValue('Dos');
});
