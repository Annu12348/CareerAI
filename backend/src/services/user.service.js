import bcrypt from "bcryptjs"
import crypto from "crypto";
import mongoUserRepository from "../respositories/implementations/mongoUserRepository.js";
import AppError from "../utils/error.js";
import {
    accessTokenVerify,
    decodeAndVerifyEmailToken,
    generateAccessToken,
    generateRefreshToken,
    generateResetToken,
    hashResetToken,
    refreshTokenVerify,
    verifyEmailToken
} from "../utils/token.js";
import redis from "../redis/redis.js";
import { emailQueue } from "../queues/email.queue.js";
import imageKitService from "./imagekit.service.js";
import { config } from "../config/config.js";

const OTP_TTL = 300;
const OTP_MAX_ATTEMPTS = 5;
const RESET_TOKEN_TTL = 600;

const RESET_TOKEN_PREFIX = "password-reset:verified:";
const BCRYPT_SALT_ROUNDS = 12;

class userServices {
    constructor() {
        this.mongoUserRepository = new mongoUserRepository();
    }

    async register(data, email) {
        const existsUser = await this.mongoUserRepository.findByEmail(email);

        if (existsUser) {
            const existingProvider = existsUser.authProviders?.[0]?.provider;

            if (existingProvider && existingProvider !== "local") {
                throw new AppError(
                    `This email is already registered via ${existingProvider.toUpperCase()}. Please sign in using ${existingProvider}.`,
                    403
                );
            }

            throw new AppError("User already exists", 401)
        }

        data.password = await bcrypt.hash(data.password, 10)

        const payload = {
            ...data,
            authProviders: [
                {
                    provider: "local",
                    providerId: crypto.randomUUID()
                },
            ],
        };

        const user = await this.mongoUserRepository.register(payload);

        if (!user) {
            throw new Error("user created error", 401)
        }

        const emailToken = verifyEmailToken(user)

        if (!emailToken) {
            throw new AppError("Failed to Email verification token", 500);
        }

        const FRONTEND_URL = "http://localhost:3000"

        if (!FRONTEND_URL) {
            throw new AppError("Frontend URL is not configured", 500);
        }

        const verificationUrl = `${FRONTEND_URL}/auth/verify-email?token=${encodeURIComponent(emailToken)}`;

        if (!verificationUrl.startsWith("http://") && !verificationUrl.startsWith("https://")) {
            throw new AppError("Invalid verification URL generated", 500);
        }

        let job;

        try {
            job = await emailQueue.add(
                "sendVerificationEmail",
                {
                    email: user.email,
                    name: user.firstName,
                    verificationUrl,
                },
                {
                    attempts: 3,
                    backoff: {
                        type: "exponential",
                        delay: 2000,
                    },
                    removeOnComplete: true,
                }
            );
        } catch (error) {
            throw new AppError("Failed to enqueue verification email. Please try again later.", 500);
        }

        if (!job || !job.id) {
            throw new AppError("Email queue did not accept the verification job.", 500);
        }

        return {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
            lastSeen: user.lastSeen,
            isOnline: user.isOnline,
            authProviders: user.authProviders,
            profileImage: user.profileImage,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };
    }

    async login(email, password) {
        email = email.trim().toLowerCase();

        const user = await this.mongoUserRepository.findByEmail(email);

        if (!user) {
            throw new AppError("Invalid email or password.", 401)
        }

        const primaryProvider = user.authProviders?.[0]?.provider;

        if (primaryProvider !== "local") {
            const providerLabel = primaryProvider
                ? primaryProvider.toUpperCase()
                : "an external provider";
            throw new AppError(
                `This account is registered via ${providerLabel}. Please sign in using ${providerLabel}.`,
                403
            );
        }

        const matchPassword = await bcrypt.compare(password, user.password)

        if (!matchPassword) {
            throw new AppError("Invalid email or password.", 401)
        }

        if (!user.isVerified) {
            throw new AppError("Please verify your email before logging in.", 403)
        }

        const status = await this.mongoUserRepository.updateLoginStatus(user._id)

        if (!status) {
            throw new AppError("Failed to update user login status. Please try again.", 500)
        }

        const access = generateAccessToken(user)
        const refresh = generateRefreshToken(user)

        return {
            user,
            access,
            refresh
        };
    }

    async refreshToken(refreshToken) {
        const decoded = await refreshTokenVerify(refreshToken)

        const user = await this.mongoUserRepository.findById(decoded._id)

        if (!user) {
            throw new AppError("User not found", 401);
        }

        const newAccessToken = generateAccessToken(user)

        return newAccessToken;
    }

    async forgetPassword(email) {
        email = email.trim().toLowerCase()

        const user = await this.mongoUserRepository.findByEmail(email);

        if (!user) {
            throw new AppError("If the account exists, an OTP has been sent.", 404);
        }

        const primaryProvider = user.authProviders?.[0]?.provider;

        if (primaryProvider && primaryProvider !== "local") {
            const providerLabel = primaryProvider.toUpperCase();
            throw new AppError(
                `This account is registered via ${providerLabel}. Password reset is not available. Please sign in using ${providerLabel}.`,
                403
            );
        }

        if (!user.isVerified) {
            throw new AppError(
                "Please verify your email before requesting a password reset.",
                403
            );
        }

        const otp = crypto.randomInt(100000, 1000000).toString()

        const otpKey = `password-reset:otp:${email}`

        const attemptKey = `password-reset:attempts:${email}`

        await redis.set(
            otpKey,
            otp,
            {
                EX: OTP_TTL
            }
        )

        await redis.set(
            attemptKey,
            "0",
            {
                EX: 300
            }
        )

        const r = await emailQueue.add(
            "sendOtp",
            {
                email,
                otp
            },
            {
                attempts: 3,
                backoff: {
                    type: "exponential",
                    delay: 2000
                },
                removeOnComplete: true,
                removeOnFail: {
                    count: 100
                }
            }
        )

        return {
            success: true,
            message: "If the account exists, an OTP has been sent."
        };
    }

    async verifyOtp(email, otp) {
        email = email.trim().toLowerCase()

        const otpKey = `password-reset:otp:${email}`
        const attemptKey = `password-reset-attemps:${email}`

        if (!/^\d{6}$/.test(otp)) {
            throw new AppError("Invalid otp", 400)
        }

        const storedOtp = await redis.get(otpKey)

        if (!storedOtp) {
            throw new AppError("OTP expired or not found", 400)
        }

        const attempts = Number(await redis.get(attemptKey)) || 0;

        if (attempts >= OTP_MAX_ATTEMPTS) {
            await redis.del(otpKey)
            await redis.del(attemptKey)

            throw new AppError(
                "Too many invalid attempts. Please request a new OTP.",
                429
            );
        }

        if (storedOtp !== otp) {
            const newAttempts = await redis.incr(attemptKey);

            if (newAttempts === 1) {
                await redis.expire(attemptKey, OTP_TTL)
            }

            if (newAttempts >= OTP_MAX_ATTEMPTS) {
                await redis.del(otpKey);
                await redis.del(attemptKey);

                throw new AppError(
                    "Too many invalid attempts. Please request a new OTP.",
                    429
                )
            }

            throw new AppError(
                "Invalid OTP",
                400
            );
        };


        await redis.del(otpKey)
        await redis.del(attemptKey)

        const resetToken = generateResetToken()

        const resetTokenHash = hashResetToken(resetToken)
        const resetKey = `${RESET_TOKEN_PREFIX}${resetTokenHash}`

        await redis.set(
            resetKey,
            email,
            {
                EX: RESET_TOKEN_TTL
            }
        )

        await redis.get(resetKey);
        await redis.ttl(resetKey);

        return {
            success: true,
            message: "OTP verified successfully",
            resetToken
        }
    }

    async updatePasswordByEmail(resetToken, newPassword) {
        if (!resetToken) {
            throw new AppError("Invalid or expired reset session", 401);
        }

        const hashedToken = hashResetToken(resetToken)
        const redisKey = `${RESET_TOKEN_PREFIX}${hashedToken}`

        const email = await redis.get(redisKey)

        if (!email) {
            throw new AppError("Invalid or expired reset session");
        }

        const user = await this.mongoUserRepository.findByEmail(email)

        if (!user) {
            await redis.del(redisKey)
            throw new AppError("Invalid or expired reset session111", 404)
        }

        const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS)

        const updatedUser = await this.mongoUserRepository.resetPasswordByEmail(
            email,
            hashedPassword
        )

        if (!updatedUser) {
            await redisClient.del(redisKey);

            throw new AppError("Unable to reset password", 500);
        }

        //await redis.del(resetKey)

        return {
            success: true,
            message: "Password reset successfully",
        }
    }

    async updateProfileImage(userId, file) {
        if (!userId) {
            throw new AppError("Authentication required", 401);
        }

        if (!file) {
            throw new AppError("Profile image is required", 400);
        }

        const currentUser = await this.mongoUserRepository.findById(userId)

        if (!currentUser) {
            throw new AppError("User not found", 404);
        }

        const uploadedImage = await imageKitService.uploadImage(
            file,
            String(userId),
            "profile"
        )

        let updatedUser;

        try {
            updatedUser = await this.mongoUserRepository.profileUpdate(
                uploadedImage,
                userId
            );

            if (!updatedUser) {
                throw new AppError("User not found", 404)
            }
        } catch (error) {
            try {
                await imageKitService.deleteImage(uploadedImage.fileId)
            } catch (cleanupError) {
                console.error("New profile image cleanup faild", {
                    fileId: uploadedImage.fileId
                })
            }
            throw error;
        }

        const oldFileId = currentUser.profileImage?.fileId;

        if (oldFileId && oldFileId !== uploadedImage.fileId) {
            try {
                await imageKitService.deleteImage(oldFileId)
            } catch (error) {
                console.error("old profile image cleanup faild", {
                    fileId: oldFileId
                })
            }
        }

        return updatedUser.profileImage;
    }

    async protectedRoutes(token) {
        if (!token) {
            throw new AppError("Unauthorized token - No token provided", 401);
        }

        let decoded;
        try {
            decoded = accessTokenVerify(token);
        } catch (error) {
            throw new AppError("Unauthorized access - Invalid or expired token", 401);
        }

        if (!decoded?._id) {
            throw new AppError("Unauthorized access - Invalid token payload", 401);
        }

        const user = await this.mongoUserRepository.findById(decoded._id);

        if (!user) {
            throw new AppError("User no longer exists", 401);
        }

        return {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
            lastSeen: user.lastSeen,
            isOnline: user.isOnline,
            authProviders: user.authProviders,
            profileImage: user.profileImage,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        }
    }

    async verifyEmail(token) {
        if (!token) {
            throw new AppError("token not found", 404)
        }

        const decoded = decodeAndVerifyEmailToken(token)

        const user = await this.mongoUserRepository.findById(decoded.userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        if (user.isVerified) {
            return {
                alreadyVerified: true,
                email: user.email,
                isVerified: true,
            };
        }

        const updatedUser = await this.mongoUserRepository.markEmailAsVerified(user._id)

        if (!updatedUser) {
            throw new AppError("Failed to verify email", 500);
        }

        return {
            alreadyVerified: false,
            email: updatedUser.email,
            isVerified: updatedUser.isVerified,
        };
    }

    async resendVerification(email) {
        const user = await this.mongoUserRepository.findByEmail(email)

        if (!user) {
            return {
                message: "If an unverified account exists with this email, a verification link has been sent.",
            };
        }

        if (user.isVerified) {
            throw new AppError("This email is already verified. Please log in.", 400);
        }

        const verificationToken = verifyEmailToken(user)

        if (!verificationToken) {
            throw new AppError("Failed to generate verification token", 500);
        }

        const FRONTEND_URL = config.FRONT_END_URLS

        if (!FRONTEND_URL) {
            throw new AppError("Frontend URL is not configured", 500);
        }

        const verificationUrl = `${FRONTEND_URL}/auth/verify-email?token=${encodeURIComponent(verificationToken)}`;

        if (!verificationUrl.startsWith("http://") && !verificationUrl.startsWith("https://")) {
            throw new AppError("Invalid verification URL generated", 500);
        }

        let job;

        try {
            job = await emailQueue.add(
                "sendVerificationEmail",
                {
                    email: user.email,
                    name: user.firstName,
                    verificationUrl,
                },
                {
                    attempts: 3,
                    backoff: {
                        type: "exponential",
                        delay: 2000,
                    },
                    removeOnComplete: true,
                }
            );
        } catch (error) {
            throw new AppError("Failed to enqueue verification email. Please try again later.", 500);
        }

        if (!job || !job.id) {
            throw new AppError("Email queue did not accept the verification job.", 500);
        }

        return "Verification email sent successfully. Please check your inbox.";
    }

    async logout(userId) {
        if (!userId) {
            throw new AppError("userId is required", 400)
        }

        const user = await this.mongoUserRepository.findById(userId)

        if (!user) {
            throw new AppError("user not found", 404)
        }

        const update = await this.mongoUserRepository.updateLogoutStatus(userId)

        if (!update) {
            throw new AppError("Failed to update logout status", 500)
        }

        return update;
    }
}

export default userServices;
