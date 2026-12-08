import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const ACCESS_TOKEN_EXPIRES_IN = "15m";
const REFRESH_TOKEN_EXPIRES_IN = "30d";
const ALGORITHMS = ["HS256"];

const getRefreshSecret = () => {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret || secret === process.env.JWT_SECRET) {
        throw new Error("JWT_REFRESH_SECRET must be set and different from JWT_SECRET");
    }
    return secret;
};

export const generateToken = (user) => {
    const payload = { id: user.id, email: user.email };
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_IN, algorithm: "HS256" });
};

export const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ALGORITHMS });
};

// The random jti makes every refresh token unique, even when issued in the same second.
export const generateRefreshToken = (user) => {
    return jwt.sign({ id: user.id }, getRefreshSecret(), {
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
        algorithm: "HS256",
        jwtid: crypto.randomUUID(),
    });
};

export const verifyRefreshToken = (token) => {
    return jwt.verify(token, getRefreshSecret(), { algorithms: ALGORITHMS });
};

export const generateTokens = (user) => ({
    accessToken: generateToken(user),
    refreshToken: generateRefreshToken(user),
});