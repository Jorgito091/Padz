import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

export const validate = (schema: ZodSchema<any>) => (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = schema.parse({ body: req.body, params: req.params, query: req.query });
    if (parsed.body) req.body = parsed.body;
    if (parsed.params) req.params = parsed.params;
    // Avoid reassigning req.query directly because in some environments it's read-only
    // Use parsed.query only for validation result, do not overwrite Express internals
    next();
  } catch (err: any) {
    return res.status(400).json({
      error: err.errors?.[0]?.message ?? 'Validation error',
      message: 'Validation error',
      details: err.errors ?? err.message,
    });
  }
};

export default validate;
