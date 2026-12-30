import { Request } from 'express';

/** Tells everyone viewing the board to reload it. */
export const emitBoardUpdated = (req: Request, boardId: string) => {
    req.app.get('io')?.to(boardId).emit('board-updated');
};
