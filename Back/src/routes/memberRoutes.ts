import { Router } from 'express';
import { addMember, getBoardMembers, removeMember, updateMemberRole } from '../controllers/memberController';
import { authenticate } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { addMemberSchema, boardIdParamSchema, removeMemberSchema, updateRoleSchema } from '../validation/common';

const router = Router();

router.use(authenticate);

router.post('/', validate(addMemberSchema), addMember);
router.get('/:boardId', validate(boardIdParamSchema), getBoardMembers);
router.patch('/role', validate(updateRoleSchema), updateMemberRole);
router.delete('/:boardId/:userId', validate(removeMemberSchema), removeMember);

export default router;
