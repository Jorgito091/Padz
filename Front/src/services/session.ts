import { User } from '../types';

const TOKEN_KEY = 'padz_token';
const REFRESH_KEY = 'padz_refresh_token';
const USER_KEY = 'padz_user';

/** Single place that reads and writes the session in localStorage. */
export const session = {
    getToken: () => localStorage.getItem(TOKEN_KEY),
    getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
    getUser(): User | null {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
        } catch {
            return null;
        }
    },
    setTokens(accessToken: string, refreshToken: string) {
        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_KEY, refreshToken);
    },
    setUser: (user: User) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
    clear() {
        [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((key) => localStorage.removeItem(key));
    },
};

/** Fired when the session can no longer be renewed. AuthContext listens to it. */
export const SESSION_EXPIRED_EVENT = 'padz:session-expired';
