import crypto from "crypto"
import mongoUserRepository from "../respositories/implementations/mongoUserRepository.js";
import AppError from "../utils/error.js";
import googleConfig from "../config/google/google.config.js";
import redisClient from "../redis/redis.js";

const OAUTH_STATE_TTL_SECONDS = 300;
const oauthStateKey = (state) => `oauth:google:state:${state}`

class GoogleServices {
    constructor() {
        this.mongoUserRepository = new mongoUserRepository()
    }

    generateState() {
        return crypto.randomBytes(32).toString("hex")
    }

    async saveOAuthState(mode = "login") {
        const state = this.generateState();

        await redisClient.set(
            oauthStateKey(state),
            JSON.stringify({ mode }),
            { EX: OAUTH_STATE_TTL_SECONDS }
        )

        return state;
    }

    async consumeOAuthState(state) {
        if (!state || typeof state !== "string") return null;

        const key = oauthStateKey(state)
        const raw = await redisClient.get(key)

        if (!raw) return null

        await redisClient.del(key);

        try {
            return JSON.parse(raw)
        } catch (error) {
            return null;
        }
    }

    generateAuthUrl(state) {
        if (!state) {
            throw new AppError("OAuth state is required", 401)
        }

        const googleAuth = googleConfig.client.generateAuthUrl({
            access_type: "online",
            scope: googleConfig.scopes,
            state,
            prompt: "select_account",
            response_type: "code"
        })

        return googleAuth;
    }

    async verifyGoogleUser(code) {
        if (!code || typeof code !== "string") {
            throw new AppError("Google authorization code is required", 400)
        }

        const { tokens } = await googleConfig.client.getToken({
            code,
            redirect_uri: googleConfig.callbackUrl
        })

        if (!tokens.id_token) {
            throw new AppError("Google ID token not received", 401)
        }

        const ticket = await googleConfig.client.verifyIdToken({
            idToken: tokens.id_token,
            audience: googleConfig.clientId
        })

        const payload = ticket.getPayload();

        if (!payload?.sub || !payload.email) {
            throw new AppError("Invalid Google account information", 401);
        }

        if (payload.email_verified !== true) {
            throw new AppError("Google email is not verified", 403);
        }

        return {
            googleId: payload.sub,
            email: payload.email.trim().toLowerCase(),
            firstName: payload.given_name || "Google",
            lastName: payload.family_name || "User",
            profileImage: payload.picture || null,
            emailVerified: true,
        }
    }

    async findGoogleUser(googleId) {
        if (!googleId) {
            throw new AppError("Google ID is required", 400)
        }

        const google = await this.mongoUserRepository.findByGoogleId(googleId)

        return google;
    }

    //5
    async createGoogleUser(data) {
        if (!data?.googleId || !data?.email) {
            throw new AppError("Invalid Google user information", 400);
        }

        const google = await this.mongoUserRepository.register({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            isVerified: true,
            isOnline: true,
            lastSeen: new Date(),
            profileImage: {
                url: data.profileImage,
                fileId: null,
                filePath: null,
            },
            authProviders: [
                {
                    provider: "google",
                    providerId: data.googleId,
                },
            ],
            role: "user",
        })

        return google;
    }

    async findOrCreateUser(googleUser) {
        let user = await this.findGoogleUser(
            googleUser.googleId
        )

        if (user) {
            if (!user.isVerified) {
                throw new AppError("Your account is not verified. Please verify your email before logging in.", 403);
            }

            return {
                user,
                isNewUser: false,
                isLinked: false
            }
        }

        const existsEmailUser = await this.mongoUserRepository.findByEmail(
            googleUser.email
        )

        if (existsEmailUser) {
            const primaryProvider = existsEmailUser.authProviders?.[0]?.provider;

            if (primaryProvider && primaryProvider !== "google") {
                const providerLabel = primaryProvider.toUpperCase();
                throw new AppError(
                    `This account is registered via ${providerLabel}. Please sign in using ${providerLabel}.`,
                    403
                );
            }

            if (!existsEmailUser.isVerified) {
                throw new AppError("Your account is not verified. Please verify your email before logging in.", 403);
            }

            return {
                user: null,
                existingUser: existsEmailUser,
                isNewUser: false,
                isLinked: false,
                requiresAccountLinking: true,
            };
        }

        try {
            const newUser = await this.createGoogleUser(
                googleUser
            );

            return {
                user: newUser,
                isNewUser: true,
                isLinked: false,
                requiresAccountLinking: false,
            };
        } catch (error) {
            if (error.code === 11000) {
                const existingUser = await this.findGoogleUser(
                    googleUser.googleId
                );

                if (existingUser) {
                    if (!existingUser.isVerified) {
                        throw new AppError("Your account is not verified. Please verify your email before logging in.", 403);
                    }

                    return {
                        user: existingUser,
                        isNewUser: false,
                        isLinked: false,
                        requiresAccountLinking: false,
                    };
                }
            }
            throw error;
        }
    }

    async handleGoogleAuthWithMode(googleUser, authMode) {
        const existingUser = await this.mongoUserRepository.findByEmail(googleUser.email);

        if (existingUser) {
            const primaryProvider = existingUser.authProviders?.[0]?.provider;
            if (primaryProvider && primaryProvider !== "google") {
                const providerLabel = primaryProvider.toUpperCase();
                throw new AppError(
                    `This account is registered via ${providerLabel}. Please sign in using ${providerLabel}.`,
                    403
                );
            }

            if (!existingUser.isVerified) {
                throw new AppError("Your account is not verified. Please verify your email before logging in.", 403);
            }
        }

        if (authMode === "signup" && existingUser) {
            return {
                status: "REDIRECT_TO_LOGIN",
                message: "Email already exists. Please login."
            }
        }

        if (authMode === "login" && !existingUser) {
            return {
                status: "REDIRECT_TO_SIGNUP",
                message: "Account not found. Please sign up."
            };
        }

        const userResult = await this.findOrCreateUser(googleUser);
        let user = userResult.user || userResult.existingUser;

        const userId = user._id

        if (userId) {
            const updatedUser = await this.mongoUserRepository.updateLoginStatus(userId);
            if (updatedUser) {
                user = updatedUser;
            }
        }

        return {
            status: "SUCCESS",
            user
        };
    }

    async linkGoogleAccount(userId, googleUser) {
        if (!userId || !googleUser?.googleId) {
            throw new AppError("User ID and Google ID are required", 400);
        }

        const existingGoogleUser = await this.findGoogleUser(
            googleUser.googleId
        );

        if (existingGoogleUser) {
            if (existingGoogleUser._id.toString() === userId.toString()) {
                return existingGoogleUser;
            }

            throw new AppError("This Google account is already linked to another user", 400);
        }

        const updatedUser = await this.mongoUserRepository.linkGoogleAccount(
            userId,
            googleUser.googleId
        );

        if (!updatedUser) {
            throw new AppError("Unable to link Google account", 404);
        }

        return updatedUser;
    }
}

export default GoogleServices;