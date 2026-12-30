import { Request } from 'express';
import prisma from '../prisma';
import { emitBoardUpdated } from './realtime';

/**
 * Removes a member along with what only makes sense while they belong to the board
 * (card assignments, star, position), and takes their sockets out of the board room.
 */
export async function removeUserFromBoard(req: Request, boardId: string, userId: string) {
    await prisma.$transaction([
        prisma.boardMember.delete({ where: { userId_boardId: { userId, boardId } } }),
        prisma.cardAssignee.deleteMany({ where: { userId, card: { list: { boardId } } } }),
        prisma.starredBoard.deleteMany({ where: { userId, boardId } }),
        prisma.boardOrder.deleteMany({ where: { userId, boardId } }),
    ]);

    // Emit first: the removed user also needs to find out
    emitBoardUpdated(req, boardId);
    req.app.get('io')?.in(userId).socketsLeave(boardId);
}
