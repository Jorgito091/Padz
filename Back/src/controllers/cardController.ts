import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../prisma';
import { AppError } from '../utils/AppError';
import { catchAsync } from '../utils/catchAsync';
import { accessibleBoardWhere, assertCanEditBoard } from '../utils/boardAccess';
import { assertCanEditCard } from '../utils/cardAccess';
import { emitBoardUpdated } from '../utils/realtime';


export const createCard = catchAsync(async (req: AuthRequest, res: Response) => {
    const { title, description, order, listId, dueDate, isDone } = req.body;

    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new AppError('List not found', 404);
    await assertCanEditBoard(list.boardId, req.userId);

    // Without an explicit order the card goes last
    const last = await prisma.card.aggregate({ where: { listId }, _max: { order: true } });
    const card = await prisma.card.create({
        data: {
            title,
            description,
            order: order ?? (last._max.order ?? -1) + 1,
            listId,
            dueDate,
            isDone
        },
    });

    emitBoardUpdated(req, list.boardId);
    res.status(201).json(card);
});

export const updateCard = catchAsync(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { title, description, order, listId, dueDate, isDone } = req.body;
    const { card, board } = await assertCanEditCard(id, req.userId!);

    // A card can only move between lists of its own board
    if (listId && listId !== card.listId) {
        const target = await prisma.list.findUnique({ where: { id: listId } });
        if (!target || target.boardId !== board.id) {
            throw new AppError('List not found in this board', 404);
        }
    }

    const updatedCard = await prisma.card.update({
        where: { id },
        data: { title, description, order, listId, dueDate, isDone }
    });

    emitBoardUpdated(req, board.id);
    res.json(updatedCard);
});

/**
 * Sets the content and order of a list in a single transaction.
 * Replaces one PUT per card, which could leave the list half-ordered.
 */
export const reorderCards = catchAsync(async (req: AuthRequest, res: Response) => {
    const { listId, cardIds } = req.body as { listId: string; cardIds: string[] };

    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new AppError('List not found', 404);
    await assertCanEditBoard(list.boardId, req.userId);

    const valid = await prisma.card.count({
        where: { id: { in: cardIds }, list: { boardId: list.boardId } }
    });
    if (valid !== new Set(cardIds).size) throw new AppError('Card not found in this board', 404);

    await prisma.$transaction(
        cardIds.map((id, order) =>
            prisma.card.update({ where: { id }, data: { listId, order } })
        )
    );

    emitBoardUpdated(req, list.boardId);
    res.status(204).send();
});

export const deleteCard = catchAsync(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { board } = await assertCanEditCard(id, req.userId!);

    await prisma.card.delete({ where: { id } });

    emitBoardUpdated(req, board.id);
    res.status(204).send();
});

export const assignUser = catchAsync(async (req: AuthRequest, res: Response) => {
    const { cardId, userId } = req.body;
    const { card, board } = await assertCanEditCard(cardId, req.userId!);

    if (board.ownerId !== userId && !board.members.some((m) => m.userId === userId)) {
        throw new AppError('User is not a member of this board', 400);
    }

    const assignment = await prisma.cardAssignee.create({
        data: { cardId, userId },
        include: { user: { select: { name: true } } }
    });

    // Create notification if assigning someone else
    if (userId !== req.userId) {
        const notification = await prisma.notification.create({
            data: {
                userId,
                type: 'CARD_ASSIGNED',
                payload: {
                    cardId,
                    cardTitle: card.title,
                    boardId: board.id,
                    assignedBy: req.userId
                }
            }
        });
        req.app.get('io')?.to(userId).emit('notification', notification);
    }

    emitBoardUpdated(req, board.id);
    res.status(201).json(assignment);
});

export const unassignUser = catchAsync(async (req: AuthRequest, res: Response) => {
    const { cardId, userId } = req.params;
    const { board } = await assertCanEditCard(cardId, req.userId!);

    await prisma.cardAssignee.delete({
        where: { cardId_userId: { cardId, userId } }
    });

    emitBoardUpdated(req, board.id);
    res.status(204).send();
});

export const searchCards = catchAsync(async (req: AuthRequest, res: Response) => {
    const { q, labelIds, assignedTo, boardId, isDone, page = '1', limit = '20' } = req.query as any;

    const pageNum = Math.max(parseInt(page as string, 10) || 1, 1);
    const take = Math.min(Math.max(parseInt(limit as string, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * take;

    // Always limited to the user's own boards; boardId only narrows it further
    const where: any = {
        list: { board: { ...accessibleBoardWhere(req.userId!), ...(boardId ? { id: boardId } : {}) } }
    };

    // Text search on title/description
    if (q) {
        where.AND = where.AND || [];
        where.AND.push({
            OR: [
                { title: { contains: q as string, mode: 'insensitive' } },
                { description: { contains: q as string, mode: 'insensitive' } }
            ]
        });
    }

    // Label filter (comma separated ids)
    if (labelIds) {
        const ids = (labelIds as string).split(',').map(s => s.trim()).filter(Boolean);
        if (ids.length) {
            where.labels = { some: { labelId: { in: ids } } };
        }
    }

    // Assigned to filter
    if (assignedTo) {
        where.assignees = { some: { userId: assignedTo as string } };
    }

    if (isDone === 'true' || isDone === 'false') {
        where.isDone = isDone === 'true';
    }

    const [cards, total] = await Promise.all([
        prisma.card.findMany({
            where,
            include: {
                list: { include: { board: { select: { id: true, title: true } } } },
                labels: { include: { label: true } },
                assignees: { include: { user: { select: { id: true, name: true, avatar: true } } } }
            },
            orderBy: { updatedAt: 'desc' },
            skip,
            take
        }),
        prisma.card.count({ where })
    ]);

    res.json({ data: cards, meta: { total, page: pageNum, limit: take } });
});

