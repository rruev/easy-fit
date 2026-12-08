import { createContext, useState, useEffect, useMemo, useCallback } from 'react';

import { authService, userService } from '../services';
import {
    startSession,
    clearSession,
    refreshSession,
    setSessionExpiredHandler,
    removeLegacyStorage
} from '../services/session';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [initializing, setInitializing] = useState(true);

    const login = useCallback(async (credentials) => {
        try {
            const { user: userData, accessToken, refreshToken } = await authService.login(credentials);
            await startSession({ accessToken, refreshToken });
            setUser(userData);
        } catch (error) {
            console.error(error.response?.data?.errors);
            throw error;
        }
    }, []);

    const register = useCallback(async (credentials) => {
        try {
            const { user: userData, accessToken, refreshToken } = await authService.register(credentials);
            await startSession({ accessToken, refreshToken });
            setUser(userData);
        } catch (error) {
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        setLoading(true);
        try {
            // Best effort: the session is cleared locally even if the server can't be reached.
            await authService.logout();
        } catch (error) {
            console.error(error.response?.data);
        }
        try {
            await clearSession();
        } finally {
            setUser(null);
            setLoading(false);
        }
    }, []);

    const fetchUser = useCallback(async () => {
        try {
            const userData = await authService.getUser();
            setUser(userData);
        } catch (error) {
            console.error(error.response?.data?.errors);
        }
    }, []);

    const updateUser = useCallback(async (userId, updatedData) => {
        try {
            setLoading(true);
            const userData = await userService.update(userId, updatedData);
            setUser(userData);
        } catch (error) {
            console.error(error.response?.data);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const deleteAccount = useCallback(async (userId) => {
        try {
            setLoading(true);
            await userService.remove(userId);
            await clearSession();
            setUser(null);
        } catch (error) {
            console.error(error.response?.data?.errors);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        setSessionExpiredHandler(() => setUser(null));

        // Restore the session from the refresh token kept in SecureStore.
        const restoreSession = async () => {
            await removeLegacyStorage();
            try {
                const { user: userData } = await refreshSession();
                if (active) setUser(userData);
            } catch {
                if (active) setUser(null);
            } finally {
                if (active) setInitializing(false);
            }
        };
        restoreSession();

        return () => {
            active = false;
            setSessionExpiredHandler(null);
        };
    }, []);

    const contextValue = useMemo(() => ({ 
        user, 
        setUser, 
        fetchUser,
        login,
        register,
        logout,
        updateUser,
        deleteAccount,
        loading,
        initializing
    }), [
        user, 
        setUser, 
        fetchUser,
        login,
        register,
        logout,
        updateUser,
        deleteAccount,
        loading,
        initializing
    ]);

    return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

