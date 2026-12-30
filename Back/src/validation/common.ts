import { z } from 'zod';

const uuid = z.string().uuid();
const name = (max: number) => z.string().trim().min(1).max(max);
const role = z.enum(['MEMBER', 'VIEWER']);

export const boardIdParamSchema = z.object({ params: z.object({ boardId: uuid }) });
export const cardIdParamSchema = z.object({ params: z.object({ cardId: uuid }) });

export const createListSchema = z.object({
  body: z.object({ title: name(200), order: z.number().int().optional(), boardId: uuid })
});
export const updateListSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({ title: name(200).optional(), order: z.number().int().optional() })
});

export const createLabelSchema = z.object({
  body: z.object({ name: name(50), color: z.string().min(1).max(50), boardId: uuid })
});
export const assignLabelSchema = z.object({ body: z.object({ cardId: uuid, labelId: uuid }) });
export const unassignLabelSchema = z.object({ params: z.object({ cardId: uuid, labelId: uuid }) });

export const createCommentSchema = z.object({
  body: z.object({ cardId: uuid, text: name(5000) })
});

export const addMemberSchema = z.object({
  body: z.object({ boardId: uuid, email: z.string().trim().email(), role: role.optional() })
});
export const updateRoleSchema = z.object({
  body: z.object({ boardId: uuid, userId: uuid, role })
});
export const removeMemberSchema = z.object({ params: z.object({ boardId: uuid, userId: uuid }) });
