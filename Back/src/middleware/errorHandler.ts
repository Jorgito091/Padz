import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

// Known Prisma errors that are the client's fault, not the server's
const prismaErrors: Record<string, { status: number; message: string }> = {
    P2002: { status: 409, message: 'Resource already exists' },
    P2003: { status: 400, message: 'Related resource does not exist' },
    P2025: { status: 404, message: 'Resource not found' },
};

export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (res.headersSent) return next(err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ error: err.message });
    }

    const known = prismaErrors[err?.code];
    if (known) {
        return res.status(known.status).json({ error: known.message });
    }

    // Errors raised by Express itself, e.g. malformed JSON or body too large
    if (err?.expose && err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ error: err.message });
    }

    // Unknown: log the detail, never send it to the client
    console.error('ERROR 💥', err);
    res.status(500).json({ error: 'Internal Server Error' });
};
