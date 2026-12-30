import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { AddressInfo } from 'net';
import { io as ClientIO, Socket } from 'socket.io-client';
import { call, closeAll, invite, io, newBoard, newUser, server, TestUser } from '../helpers';

let owner: TestUser, member: TestUser;
let socket: Socket;

const next = (event: string) => new Promise<any>((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`no llegó "${event}"`)), 2000);
  socket.once(event, (data) => { clearTimeout(timer); resolve(data); });
});

const waitForRoom = async (room: string) => {
  for (let i = 0; i < 100 && !io.sockets.adapter.rooms.has(room); i++) await new Promise((r) => setTimeout(r, 20));
};

beforeAll(async () => {
  [owner, member] = await Promise.all([newUser(), newUser()]);
  await new Promise<void>((resolve) => { server.listen(0, () => resolve()); });
  socket = ClientIO(`http://localhost:${(server.address() as AddressInfo).port}`, {
    auth: { token: member.token }, transports: ['websocket'],
  });
  await next('connect');
});
afterAll(async () => {
  socket?.disconnect();
  await closeAll();
});

test('la notificación de asignación llega sin emitir join-user', async () => {
  const { board, card } = await newBoard(owner);
  await invite(owner, board.id, member);
  const received = next('notification');
  await call(owner, 'post', '/cards/assign', { cardId: card.id, userId: member.id });
  expect((await received).payload.cardId).toBe(card.id);
});

test('las etiquetas avisan al tablero y un miembro expulsado deja de recibir', async () => {
  const { board } = await newBoard(owner);
  await invite(owner, board.id, member);
  socket.emit('join-board', board.id);
  await waitForRoom(board.id);

  let updated = next('board-updated');
  await call(owner, 'post', '/labels', { name: 'Urgente', color: '#f00', boardId: board.id });
  await updated;

  updated = next('board-updated');
  await call(owner, 'delete', `/members/${board.id}/${member.id}`);
  await updated;
  expect(io.sockets.adapter.rooms.has(board.id)).toBe(false);
});
