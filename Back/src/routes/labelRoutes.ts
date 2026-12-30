import { Router } from 'express';
import * as labelController from '../controllers/labelController';
import { authenticate } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { idParamSchema } from '../validation/board';
import { assignLabelSchema, boardIdParamSchema, createLabelSchema, unassignLabelSchema } from '../validation/common';

const router = Router();

router.use(authenticate);

router.get('/board/:boardId', validate(boardIdParamSchema), labelController.getBoardLabels);
router.post('/', validate(createLabelSchema), labelController.createLabel);
router.delete('/:id', validate(idParamSchema), labelController.deleteLabel);
router.post('/assign', validate(assignLabelSchema), labelController.addLabelToCard);
router.delete('/unassign/:cardId/:labelId', validate(unassignLabelSchema), labelController.removeLabelFromCard);

export default router;
