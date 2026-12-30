import prisma from '../prisma';
import { AppError } from './AppError';

/** Prisma filter: boards the user owns or is a member of. */
export const accessibleBoardWhere = (userId: string) => ({
    OR: [{ ownerId: userId }, { members: { some: { userId } } }],
});

/** Loads a board and checks that the user can at least read it. */
export async function getBoardWithAccess(boardId: string, userId?: string) {
    if (!userId) throw new AppError('Unauthorized', 401);

    const board = await prisma.board.findUnique({
        where: { id: boardId },
        include: { members: true },
    });
    if (!board) throw new AppError('Board not found', 404);

    const isOwner = board.ownerId === userId;
    const member = board.members.find((m) => m.userId === userId);
    if (!isOwner && !member) throw new AppError('Access denied', 403);

    return { board, isOwner, canEdit: isOwner || member?.role === 'MEMBER' };
}

/** Same as above, but also requires edit permission (owner or MEMBER). */
export async function assertCanEditBoard(boardId: string, userId?: string) {
    const access = await getBoardWithAccess(boardId, userId);
    if (!access.canEdit) throw new AppError('Access denied. Insufficient permissions.', 403);
    return access;
}
