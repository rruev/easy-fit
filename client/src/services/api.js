import axios from 'axios';

import { getAccessToken, refreshSession } from './session';

const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL, // Replace with your API base URL
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;

        // _retry guarantees each request is replayed at most once, so a 401 after a
        // successful refresh is returned to the caller instead of looping.
        if (error.response?.status !== 401 || !original || original._retry || original.skipAuthRefresh) {
            throw error;
        }
        original._retry = true;

        try {
            await refreshSession();
        } catch {
            throw error;
        }

        return api(original);
    }
);

export default api;