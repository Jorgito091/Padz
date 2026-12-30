import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { User } from '../types';
import { session, SESSION_EXPIRED_EVENT } from '../services/session';
import { socketService } from '../services/socket';


interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    updateUser: (user: User) => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const savedToken = session.getToken();
        const savedUser = session.getUser();

        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(savedUser);
            socketService.connect();
        }
        setIsLoading(false);
    }, []);

    const startSession = ({ user, accessToken, refreshToken }: { user: User; accessToken: string; refreshToken: string }) => {
        session.setTokens(accessToken, refreshToken);
        session.setUser(user);
        setUser(user);
        setToken(accessToken);
        socketService.connect();
    };

    const endSession = useCallback(() => {
        session.clear();
        socketService.disconnect();
        setUser(null);
        setToken(null);
    }, []);

    useEffect(() => {
        window.addEventListener(SESSION_EXPIRED_EVENT, endSession);
        return () => window.removeEventListener(SESSION_EXPIRED_EVENT, endSession);
    }, [endSession]);

    const login = async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password });
        startSession(response.data);
    };

    const register = async (name: string, email: string, password: string) => {
        const response = await api.post('/auth/register', { name, email, password });
        startSession(response.data);
    };

    const logout = () => {
        // Revoke the token on the server; logging out here does not depend on the reply
        api.post('/auth/logout', { refreshToken: session.getRefreshToken() }).catch(() => undefined);
        endSession();
    };

    const updateUser = (updatedUser: User) => {
        setUser(updatedUser);
        session.setUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
