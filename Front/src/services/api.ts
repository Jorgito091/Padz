import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { session, SESSION_EXPIRED_EVENT } from './session';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = session.getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const requestNewTokens = async (staleToken: string | null): Promise<string> => {
    // Another tab may have renewed the session while we waited for the lock
    const current = session.getToken();
    if (current && current !== staleToken) return current;

    const refreshToken = session.getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token');

    // Plain axios: this call must not go through the interceptors
    const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
    session.setTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
};

let refreshing: Promise<string> | null = null;

/**
 * Renews the access token. Each refresh token works only once, so simultaneous calls
 * share the same request and tabs take turns through a browser lock.
 */
export const refreshSession = (staleToken = session.getToken()): Promise<string> => {
    if (!refreshing) {
        const run = () => requestNewTokens(staleToken);
        refreshing = Promise.resolve(navigator.locks ? navigator.locks.request('padz-refresh', run) : run())
            .finally(() => { refreshing = null; });
    }
    return refreshing;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as RetriableConfig | undefined;
        const isCredentialsCall = /^\/auth\/(login|register|refresh|logout)/.test(config?.url ?? '');
        if (error.response?.status !== 401 || !config || config._retried || isCredentialsCall) {
            return Promise.reject(error);
        }

        config._retried = true;
        const usedToken = String(config.headers.Authorization ?? '').replace('Bearer ', '');
        try {
            await refreshSession(usedToken);
        } catch (refreshError) {
            // Only a rejection ends the session; a network failure does not
            const status = (refreshError as AxiosError).response?.status;
            if (status === 401 || status === 400 || !session.getRefreshToken()) {
                window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
            }
            return Promise.reject(error);
        }
        return api(config);
    }
);

/** Message sent by the server, or the given fallback. */
export const getErrorMessage = (error: unknown, fallback: string): string => {
    const data = (error as AxiosError<{ error?: string; message?: string }>).response?.data;
    return data?.error || data?.message || fallback;
};

export default api;
