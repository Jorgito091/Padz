import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { call, closeAll, invite, newBoard, newUser, TestUser } from '../helpers';

let owner: TestUser, member: TestUser, viewer: TestUser, stranger: TestUser;
let b: Awaited<ReturnType<typeof newBoard>>;

beforeAll(async () => {
  [owner, member, viewer, stranger] = await Promise.all(['O', 'M', 'V', 'S'].map((n) => newUser(n)));
  b = await newBoard(owner);
  await invite(owner, b.board.id, member);
  await invite(owner, b.board.id, viewer, 'VIEWER');
});
afterAll(closeAll);

describe('un usuario ajeno no ve ni toca el tablero', () => {
  test.each([
    ['comentarios', () => call(stranger, 'get', `/comments/${b.card.id}`)],
    ['comentar', () => call(stranger, 'post', '/comments', { cardId: b.card.id, text: 'x' })],
    ['etiquetas', () => call(stranger, 'get', `/labels/board/${b.board.id}`)],
    ['miembros', () => call(stranger, 'get', `/members/${b.board.id}`)],
    ['reordenar tableros', () => call(stranger, 'put', '/boards/reorder', { boardIds: [{ id: b.board.id, order: 9 }] })],
  ])('%s → 403', async (_name, run) => {
    expect((await run()).status).toBe(403);
  });

  test('la búsqueda no devuelve tarjetas ajenas', async () => {
    expect((await call(stranger, 'get', '/cards/search')).body.data).toEqual([]);
    expect((await call(stranger, 'get', `/cards/search?boardId=${b.board.id}`)).body.data).toEqual([]);
    expect((await call(member, 'get', '/cards/search')).body.data).toHaveLength(1);
  });
});

test('un miembro puede leer las listas', async () => {
  expect((await call(member, 'get', `/lists?boardId=${b.board.id}`)).status).toBe(200);
});

test('un invitado comenta pero no edita', async () => {
  expect((await call(viewer, 'post', '/comments', { cardId: b.card.id, text: 'hola' })).status).toBe(201);
  expect((await call(viewer, 'put', `/cards/${b.card.id}`, { title: 'x' })).status).toBe(403);
  expect((await call(viewer, 'put', '/cards/reorder', { listId: b.listA.id, cardIds: [b.card.id] })).status).toBe(403);
});

test('una tarjeta no se mueve ni se etiqueta con recursos de otro tablero', async () => {
  const other = await newBoard(owner);
  const label = (await call(owner, 'post', '/labels', { name: 'L', color: '#fff', boardId: other.board.id })).body;
  expect((await call(member, 'put', `/cards/${b.card.id}`, { listId: other.listA.id })).status).toBe(404);
  expect((await call(owner, 'post', '/labels/assign', { cardId: b.card.id, labelId: label.id })).status).toBe(404);
  expect((await call(owner, 'put', '/cards/reorder', { listId: b.listA.id, cardIds: [other.card.id] })).status).toBe(404);
});

test('solo se asigna a gente del tablero, y repetir da 409', async () => {
  const assign = (userId: string) => call(owner, 'post', '/cards/assign', { cardId: b.card.id, userId });
  expect((await assign(stranger.id)).status).toBe(400);
  expect((await assign(owner.id)).status).toBe(201);
  expect((await assign(owner.id)).status).toBe(409);
  expect((await call(owner, 'delete', `/cards/unassign/${b.card.id}/${member.id}`)).status).toBe(404);
});

test('el rol debe ser MEMBER o VIEWER', async () => {
  const res = await call(owner, 'patch', '/members/role', { boardId: b.board.id, userId: member.id, role: 'ADMIN' });
  expect(res.status).toBe(400);
});
