import request from 'supertest';
import { randomUUID } from 'crypto';
import prisma from '../src/prisma';
import { createApp } from '../src/server';

export const { app, server, io } = createApp();

export interface TestUser { id: string; email: string; token: string; refreshToken: string }

export async function newUser(name = 'Test'): Promise<TestUser> {
  const email = `${randomUUID()}@example.com`;
  const res = await request(app).post('/api/auth/register').send({ email, password: 'Abc!1234', name });
  if (res.status !== 201) throw new Error(`register: ${res.status} ${JSON.stringify(res.body)}`);
  return { id: res.body.user.id, email, token: res.body.accessToken, refreshToken: res.body.refreshToken };
}

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
export const call = (user: TestUser, method: Method, path: string, body?: object) => {
  const req = request(app)[method](`/api${path}`).set('Authorization', `Bearer ${user.token}`);
  return body ? req.send(body) : req;
};

/** Board with two lists and one card in the first. */
export async function newBoard(owner: TestUser) {
  const board = (await call(owner, 'post', '/boards', { title: 'Tablero' })).body;
  const listA = (await call(owner, 'post', '/lists', { title: 'A', order: 0, boardId: board.id })).body;
  const listB = (await call(owner, 'post', '/lists', { title: 'B', order: 1, boardId: board.id })).body;
  const card = (await call(owner, 'post', '/cards', { title: 'Tarjeta', order: 0, listId: listA.id })).body;
  return { board, listA, listB, card };
}

export const invite = (owner: TestUser, boardId: string, user: TestUser, role = 'MEMBER') =>
  call(owner, 'post', '/members', { boardId, email: user.email, role });

export const closeAll = async () => {
  await new Promise<void>((resolve) => { io.close(() => resolve()); });
  await prisma.$disconnect();
};
