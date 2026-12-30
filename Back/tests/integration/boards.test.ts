import { afterAll, expect, test } from '@jest/globals';
import request from 'supertest';
import { app, call, closeAll, invite, newBoard, newUser } from '../helpers';

afterAll(closeAll);

test('reorder mueve la tarjeta de lista y guarda el orden', async () => {
  const owner = await newUser();
  const { board, listA, listB, card } = await newBoard(owner);
  const second = (await call(owner, 'post', '/cards', { title: 'Dos', order: 0, listId: listB.id })).body;
  expect((await call(owner, 'put', '/cards/reorder', { listId: listB.id, cardIds: [card.id, second.id] })).status).toBe(204);
  const { lists } = (await call(owner, 'get', `/boards/${board.id}`)).body;
  expect(lists.find((l: any) => l.id === listA.id).cards).toHaveLength(0);
  expect(lists.find((l: any) => l.id === listB.id).cards.map((c: any) => c.id)).toEqual([card.id, second.id]);
});

test('sin "order", listas y tarjetas nuevas van al final', async () => {
  const owner = await newUser();
  const { board, listA } = await newBoard(owner);
  const card = await call(owner, 'post', '/cards', { title: 'Nueva', listId: listA.id });
  expect([card.status, card.body.order]).toEqual([201, 1]);
  const list = await call(owner, 'post', '/lists', { title: 'C', boardId: board.id });
  expect([list.status, list.body.order]).toEqual([201, 2]);
});

test('cada usuario tiene su propio orden de tableros', async () => {
  const [owner, member] = await Promise.all([newUser(), newUser()]);
  const one = (await newBoard(owner)).board.id;
  const two = (await newBoard(owner)).board.id;
  await Promise.all([one, two].map((id) => invite(owner, id, member)));
  const ids = async (u: typeof owner) => (await call(u, 'get', '/boards')).body.map((x: any) => x.id);
  await call(owner, 'put', '/boards/reorder', { boardIds: [{ id: one, order: 0 }, { id: two, order: 1 }] });
  await call(member, 'put', '/boards/reorder', { boardIds: [{ id: two, order: 0 }, { id: one, order: 1 }] });
  expect(await ids(owner)).toEqual([one, two]);
  expect(await ids(member)).toEqual([two, one]);
});

test('al sacar a un miembro se quitan sus asignaciones', async () => {
  const [owner, member] = await Promise.all([newUser(), newUser()]);
  const { board, card } = await newBoard(owner);
  await invite(owner, board.id, member);
  await call(owner, 'post', '/cards/assign', { cardId: card.id, userId: member.id });
  expect((await call(owner, 'delete', `/members/${board.id}/${member.id}`)).status).toBe(200);
  const res = await call(owner, 'get', `/boards/${board.id}`);
  expect(res.body.lists[0].cards[0].assignees).toEqual([]);
  expect((await call(member, 'get', `/boards/${board.id}`)).status).toBe(403);
});

test('el perfil se guarda con el avatar vacío', async () => {
  const user = await newUser();
  const res = await call(user, 'put', '/auth/profile', { name: 'Otro', avatar: '' });
  expect(res.status).toBe(200);
  expect(res.body.user).toMatchObject({ name: 'Otro', avatar: null });
});

test('un refresh token sirve una sola vez, aun con peticiones simultáneas', async () => {
  const { refreshToken } = await newUser();
  const results = await Promise.all([1, 2, 3].map(() => request(app).post('/api/auth/refresh').send({ refreshToken })));
  expect(results.map((r) => r.status).sort()).toEqual([200, 401, 401]);
});

test('entradas inválidas dan 4xx, no 500', async () => {
  const user = await newUser();
  expect((await request(app).post('/api/auth/refresh')).status).toBe(400);
  expect((await request(app).post('/api/auth/logout')).status).toBe(204);
  expect((await request(app).post('/api/auth/login').type('json').send('{mal')).status).toBe(400);
  expect((await call(user, 'post', '/lists', {})).status).toBe(400);
  expect((await call(user, 'get', '/comments/no-es-uuid')).status).toBe(400);
});

test('limpiar notificaciones borra solo las propias', async () => {
  const [owner, member] = await Promise.all([newUser(), newUser()]);
  const { board, card } = await newBoard(owner);
  await invite(owner, board.id, member);
  await call(owner, 'post', '/cards/assign', { cardId: card.id, userId: member.id });
  await call(owner, 'delete', '/notifications');
  expect((await call(member, 'get', '/notifications')).body).toHaveLength(1);
  expect((await call(member, 'delete', '/notifications')).status).toBe(204);
  expect((await call(member, 'get', '/notifications')).body).toHaveLength(0);
});
