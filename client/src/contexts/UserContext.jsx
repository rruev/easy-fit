import { createContext, useState, useEffect, useMemo, useCallback } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { authService, userService } from '../services';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const login = useCallback(async (credentials) => {
        try {
            const userData = await authService.login(credentials);
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            console.error(error.response?.data?.errors);
            throw error;
        }
    }, []);

    const register = useCallback(async (credentials) => {
        try {
            const userData = await authService.register(credentials);
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await AsyncStorage.removeItem('user');
            await authService.logout();
            setUser(null);
        } catch (error) {
            console.error(error.response?.data?.errors);
            throw error;
        }
    }, []);

    const fetchUser = useCallback(async () => {
        try {
            const userData = await authService.getUser();
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            console.error(error.response?.data?.errors);
        }
    }, []);

    const updateUser = useCallback(async (userId, updatedData) => {
        try {
            const userData = await userService.update(userId, updatedData);
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
            console.error(error.response?.data);
            throw error;
        }
    }, []);

    const deleteAccount = useCallback(async (userId) => {
        try {
            await userService.remove(userId);
            setUser(null);
            await AsyncStorage.removeItem('user');
        } catch (error) {
            console.error(error.response?.data?.errors);
            throw error;
        }
    }, []);

    const loadUserFromStorage = useCallback(async () => {
        try {
            const storedUser = await AsyncStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error(error);
        }
    }, []);

    useEffect(() => {
        loadUserFromStorage();
        fetchUser();
    }, [loadUserFromStorage, fetchUser]);

    const contextValue = useMemo(() => ({ 
        user, 
        setUser, 
        fetchUser,
        login,
        register,
        logout,
        updateUser,
        deleteAccount
    }), [
        user, 
        setUser, 
        fetchUser,
        login,
        register,
        logout,
        updateUser,
        deleteAccount
    ]);

    return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

