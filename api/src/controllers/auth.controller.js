import { authService, userService } from "../services/index.js";
import { getErrors } from "../utils/errors.util.js";
import { userRegisterSchema, userLoginSchema, refreshTokenSchema } from "../schemas/user.schema.js";

export const register = async (req, res) => {
    try {
        const validatedData = await userRegisterSchema.parseAsync(req.body);
        const { user, accessToken, refreshToken } = await authService.register(validatedData);

        res.status(201).json({
            user: { id: user.id, email: user.email, photoUrl: user.photoUrl },
            accessToken,
            refreshToken,
        });
    } catch (error) {
        const errors = getErrors(error);
        res.status(400).json({ errors });
    }
}

export const login = async (req, res) => {
    try {
        const validatedData = await userLoginSchema.parseAsync(req.body);
        const { user, accessToken, refreshToken } = await authService.login(validatedData);

        res.status(200).json({
            user: { id: user.id, email: user.email, photoUrl: user.photoUrl },
            accessToken,
            refreshToken,
        });
    } catch (error) {
        const errors = getErrors(error);
        res.status(400).json({ errors });
    }
}

export const refresh = async (req, res) => {
    try {
        const { refreshToken } = await refreshTokenSchema.parseAsync(req.body);
        const { user, accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken);

        res.status(200).json({
            user: { id: user.id, email: user.email, photoUrl: user.photoUrl },
            accessToken,
            refreshToken: newRefreshToken,
        });
    } catch (error) {
        if (error.name === 'InvalidRefreshToken') {
            return res.status(401).json({ message: 'Invalid or expired refresh token.' });
        }
        if (error.name === 'ZodError') {
            return res.status(400).json({ errors: getErrors(error) });
        }
        console.error('Refresh error:', error);
        res.status(500).json({ message: 'Could not refresh session.' });
    }
}

export const logout = (req, res) => {
    res.status(200).json({ message: "Logged out successfully" });
}

export const getUser = async (req, res) => {
    try {
        const user = await userService.findByEmail(req.user.email);
        if (!user) {
            return res.status(404).json({ authentication: ["User not found"] });
        }
        res.status(200).json({
            id: user.id,
            email: user.email,
            photoUrl: user.photoUrl,
        });
    } catch (error) {
        const errors = getErrors(error);
        res.status(400).json({ errors });
    }
}