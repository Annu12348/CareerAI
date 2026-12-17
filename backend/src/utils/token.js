import jwt from "jsonwebtoken"
import { config } from "../config/config.js"
import AppError from "./error.js"
import crypto from "crypto"

export const generateAccessToken = (user) => {
    const access = jwt.sign(
        { _id: user._id, user: user.role },
        config.JWT_ACCESS_SECRET_KEY,
        { expiresIn: "1m" }
    )

    return access
}

export const generateRefreshToken = (user) => {
    const refresh = jwt.sign(
        { _id: user._id, user: user.role },
        config.JWT_REFRESH_SECRET_KEY,
        //{ expiresIn: "7d" }
        { expiresIn: "2m" }
    )
 
    return refresh;
}

export const verifyEmailToken = (user) => {
    if (!user || !user._id) {
        throw new AppError("Valid user data is required to generate verification token", 400);
    }

    const secret = config.JWT_ACCESS_SECRET_KEY;
    if (!secret) {
        throw new AppError("JWT signing secret is not configured", 500);
    }

    try {
        const emailToken = jwt.sign(
            {
                userId: user._id.toString(),
                purpose: "email_verification",
            },
            secret,
            {
                expiresIn: "24h",
            }
        );

        return emailToken;
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError("Failed to generate email verification token", 500);
    }
}

export const accessTokenVerify = (token) => {
    try {
        const decoded = jwt.verify(
            token,
            config.JWT_ACCESS_SECRET_KEY
        );

        return decoded;

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new AppError("Access token expired", 401);
        }

        throw new AppError("Invalid access token", 401);
    }
};

export const refreshTokenVerify = (token) => {
    try {
        const decoded = jwt.verify(
            token,
            config.JWT_REFRESH_SECRET_KEY
        );

        return decoded;
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new AppError("Refresh token expired", 401);
        }

        throw new AppError("Invalid refresh token", 401);
    }
}

export const decodeAndVerifyEmailToken = (token) => {
    if (!token || typeof token !== "string") {
        throw new AppError("Verification token is required", 400);
    }

    const secret = config.JWT_ACCESS_SECRET_KEY;
    if (!secret) {
        throw new AppError("JWT secret is not configured", 500);
    }

    try {
        const decoded = jwt.verify(token, secret);

        if (decoded.purpose !== "email_verification" || !decoded.userId) {
            throw new AppError("Invalid verification token purpose", 400);
        }

        return decoded;
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        if (error.name === "TokenExpiredError") {
            throw new AppError("Verification link has expired", 400);
        }
        throw new AppError("Invalid verification token", 400);
    }
};

export const generateResetToken = () => {
    return crypto.randomBytes(32).toString("hex")
}

export const hashResetToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex")
}