import { Router } from 'express';
import * as listController from '../controllers/listController';
import { authenticate } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { idParamSchema } from '../validation/board';
import { createListSchema, updateListSchema } from '../validation/common';

const router = Router();

router.use(authenticate);

router.get('/', listController.getLists);
router.post('/', validate(createListSchema), listController.createList);
router.put('/:id', validate(updateListSchema), listController.updateList);
router.delete('/:id', validate(idParamSchema), listController.deleteList);

export default router;
