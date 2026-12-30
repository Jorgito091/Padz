import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../prisma';
import { AppError } from '../utils/AppError';
import { catchAsync } from '../utils/catchAsync';
import { assertCanEditBoard, getBoardWithAccess } from '../utils/boardAccess';
import { assertCanEditCard } from '../utils/cardAccess';
import { emitBoardUpdated } from '../utils/realtime';

export const getBoardLabels = catchAsync(async (req: AuthRequest, res: Response) => {
    const { boardId } = req.params;
    await getBoardWithAccess(boardId, req.userId);

    const labels = await prisma.label.findMany({ where: { boardId } });
    res.json(labels);
});

export const createLabel = catchAsync(async (req: AuthRequest, res: Response) => {
    const { name, color, boardId } = req.body;
    await assertCanEditBoard(boardId, req.userId);

    const label = await prisma.label.create({ data: { name, color, boardId } });

    emitBoardUpdated(req, boardId);
    res.status(201).json(label);
});

export const deleteLabel = catchAsync(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const label = await prisma.label.findUnique({ where: { id } });
    if (!label) throw new AppError('Label not found', 404);
    await assertCanEditBoard(label.boardId, req.userId);

    await prisma.label.delete({ where: { id } });

    emitBoardUpdated(req, label.boardId);
    res.status(204).send();
});

export const addLabelToCard = catchAsync(async (req: AuthRequest, res: Response) => {
    const { cardId, labelId } = req.body;
    const { board } = await assertCanEditCard(cardId, req.userId!);

    const label = await prisma.label.findUnique({ where: { id: labelId } });
    if (!label || label.boardId !== board.id) {
        throw new AppError('Label not found in this board', 404);
    }

    const cardLabel = await prisma.cardLabel.create({ data: { cardId, labelId } });

    emitBoardUpdated(req, board.id);
    res.status(201).json(cardLabel);
});

export const removeLabelFromCard = catchAsync(async (req: AuthRequest, res: Response) => {
    const { cardId, labelId } = req.params;
    const { board } = await assertCanEditCard(cardId, req.userId!);

    await prisma.cardLabel.delete({ where: { cardId_labelId: { cardId, labelId } } });

    emitBoardUpdated(req, board.id);
    res.status(204).send();
});
