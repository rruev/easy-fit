import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REFRESH_TOKEN_KEY = 'refresh-token';
const LEGACY_USER_KEY = 'user';

// Separate client without interceptors so a failing refresh can never trigger another refresh.
const refreshClient = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
    headers: { 'Content-Type': 'application/json' }
});

// The access token only ever lives in memory.
let accessToken = null;
let refreshPromise = null;
// Bumped on every clear so a refresh that was in flight during logout can't revive the session.
let sessionVersion = 0;
let onSessionExpired = null;

export const getAccessToken = () => accessToken;

export const setSessionExpiredHandler = (handler) => {
    onSessionExpired = handler;
};

export const startSession = async ({ accessToken: newAccessToken, refreshToken }) => {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    accessToken = newAccessToken;
};

export const clearSession = async () => {
    sessionVersion += 1;
    accessToken = null;
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
};

// Auth state used to be cached in AsyncStorage; drop leftovers from older app versions.
export const removeLegacyStorage = () => AsyncStorage.removeItem(LEGACY_USER_KEY).catch(() => {});

const isRejection = (error) => [400, 401, 403].includes(error.response?.status);

const performRefresh = async () => {
    const version = sessionVersion;

    try {
        const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
            throw new Error('No refresh token');
        }

        const { data } = await refreshClient.post('auth/refresh', { refreshToken });
        if (version !== sessionVersion) {
            throw new Error('Session cleared during refresh');
        }
        await startSession(data);
        return data;
    } catch (error) {
        if (version === sessionVersion) {
            if (isRejection(error)) {
                await clearSession();
            } else {
                // Network/server error: require login, but keep the refresh token for the next launch.
                accessToken = null;
            }
            onSessionExpired?.();
        }
        throw error;
    }
};

// Concurrent callers share one request, so the rotated refresh token is never used twice.
export const refreshSession = () => {
    if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};
