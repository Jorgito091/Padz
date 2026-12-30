import dotenv from 'dotenv';

// Se carga aquí, y no en server.ts, para que las variables existan antes de que
// cualquier otro módulo las lea al importarse.
dotenv.config();

const DEV_JWT_SECRET = 'supersecretkey';

function resolveJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (secret) return secret;
    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET es obligatorio en producción');
    }
    return DEV_JWT_SECRET;
}

export const JWT_SECRET = resolveJwtSecret();
export const PORT = process.env.PORT || 4000;
// Peticiones por IP cada 15 minutos
export const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX || '2000', 10);
export const AUTH_RATE_LIMIT_MAX = parseInt(process.env.AUTH_RATE_LIMIT_MAX || '30', 10);
