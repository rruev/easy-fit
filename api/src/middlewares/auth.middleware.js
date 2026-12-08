import { verifyToken } from '../utils/token.util.js';

export const authMiddleware = (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');

    if (scheme !== 'Bearer' || !token) {
        return next();
    }

    try {
        req.user = verifyToken(token);
    } catch (error) {
        req.user = undefined;
    }

    next();
};

export const isAuthenticated = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Access denied. User not authenticated.' });
    }
    next();
};

export const isGuest = (req, res, next) => {
    if (req.user) {
        return res.status(403).json({ message: 'Access denied. User is already authenticated.' });
    }
    next();
};

