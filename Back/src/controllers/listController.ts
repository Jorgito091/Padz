import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../prisma';
import { AppError } from '../utils/AppError';
import { catchAsync } from '../utils/catchAsync';
import { assertCanEditBoard, getBoardWithAccess } from '../utils/boardAccess';
import { emitBoardUpdated } from '../utils/realtime';

async function getEditableList(id: string, userId?: string) {
    const list = await prisma.list.findUnique({ where: { id } });
    if (!list) throw new AppError('List not found', 404);
    await assertCanEditBoard(list.boardId, userId);
    return list;
}

export const getLists = catchAsync(async (req: AuthRequest, res: Response) => {
    const { boardId } = req.query;
    if (!boardId) throw new AppError('boardId is required', 400);

    await getBoardWithAccess(String(boardId), req.userId);

    const lists = await prisma.list.findMany({
        where: { boardId: String(boardId) },
        include: { cards: { orderBy: { order: 'asc' } } },
        orderBy: { order: 'asc' },
    });
    res.json(lists);
});

export const createList = catchAsync(async (req: AuthRequest, res: Response) => {
    const { title, order, boardId } = req.body;
    await assertCanEditBoard(boardId, req.userId);

    // Without an explicit order the list goes last
    const last = await prisma.list.aggregate({ where: { boardId }, _max: { order: true } });
    const list = await prisma.list.create({
        data: { title, boardId, order: order ?? (last._max.order ?? -1) + 1 },
    });

    emitBoardUpdated(req, boardId);
    res.status(201).json(list);
});

export const updateList = catchAsync(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { title, order } = req.body;
    const list = await getEditableList(id, req.userId);

    const updatedList = await prisma.list.update({ where: { id }, data: { title, order } });

    emitBoardUpdated(req, list.boardId);
    res.json(updatedList);
});

export const deleteList = catchAsync(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const list = await getEditableList(id, req.userId);

    await prisma.list.delete({ where: { id } });

    emitBoardUpdated(req, list.boardId);
    res.status(204).send();
});
