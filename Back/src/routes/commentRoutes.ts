import { Router } from 'express';
import { createComment, getComments, deleteComment } from '../controllers/commentController';
import { authenticate } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { idParamSchema } from '../validation/board';
import { cardIdParamSchema, createCommentSchema } from '../validation/common';

const router = Router();

router.use(authenticate);

router.post('/', validate(createCommentSchema), createComment);
router.get('/:cardId', validate(cardIdParamSchema), getComments);
router.delete('/:id', validate(idParamSchema), deleteComment);

export default router;
