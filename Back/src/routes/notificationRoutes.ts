import { Router } from 'express';
import * as notificationController from '../controllers/notificationController';
import { authenticate } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { idParamSchema } from '../validation/board';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.delete('/', notificationController.clearNotifications);
router.put('/:id/read', validate(idParamSchema), notificationController.markAsRead);
router.delete('/:id', validate(idParamSchema), notificationController.deleteNotification);

export default router;
