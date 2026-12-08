import bcrypt from "bcrypt";

import { userService } from "./index.js";
import { generateTokens, verifyRefreshToken } from "../utils/token.util.js";

const invalidRefreshToken = () => {
    const error = new Error("Invalid refresh token");
    error.name = 'InvalidRefreshToken';
    return error;
};

export const register = async (data) => {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await userService.create({ ...data, password: hashedPassword });
    return { user, ...generateTokens(user) };
};

export const refresh = async (refreshToken) => {
    let payload;
    try {
        payload = verifyRefreshToken(refreshToken);
    } catch {
        throw invalidRefreshToken();
    }

    const user = await userService.findById(payload.id);
    if (!user) {
        throw invalidRefreshToken();
    }

    return { user, ...generateTokens(user) };
};

export const login = async (data) => {
    const user = await userService.findByEmail(data.email);
    if (!user) {
        const error = new Error("User not found");
        error.name = 'UserNotFound';
        throw error;
    }
    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
        const error = new Error("Invalid password");
        error.name = 'InvalidPassword';
        throw error;
    }
    return { user, ...generateTokens(user) };
};