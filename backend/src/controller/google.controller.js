import { config } from "../config/config.js";
import { accessCookieOptions, refreshCookieOptions } from "../config/cookie/cookie.config.js";
import GoogleServices from "../services/google.service.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";

class GoogleController {
    constructor() {
        this.GooglrService = new GoogleServices()
    }

    async googleLoginInit(req, res, next) {
        try {
            const state = await this.GooglrService.saveOAuthState("login")
            const authUrl = await this.GooglrService.generateAuthUrl(state)

            res.status(200).json({
                data: authUrl
            })
        } catch (error) {
            next(error)
        }
    }

    async googleSignupInit(req, res, next) {
        try {
            const state = await this.GooglrService.saveOAuthState("signup");
            const authUrl = await this.GooglrService.generateAuthUrl(state)

            res.status(200).json({
                data: authUrl
            })
        } catch (error) {
            next(error)
        }
    }

    async googleCallback(req, res, next) {
        try {
            const { code, state, error } = req.query;

            if (error) {
                return res.redirect(
                    `${config.FRONT_END_URLS}/auth/login?error=google_access_denied`
                );
            }

            if (typeof code !== "string" || typeof state !== "string") {
                return res.redirect(
                    `${config.FRONT_END_URLS}/auth/login?error=invalid_google_callback`
                );
            }

            const oauthData = await this.GooglrService.consumeOAuthState(state);

            if (!oauthData?.mode) {
                return res.redirect(
                    `${config.FRONT_END_URLS}/auth/login?error=invalid_oauth_state`
                );
            }

            const authMode = oauthData.mode;

            const googleUser = await this.GooglrService.verifyGoogleUser(code);
            const authResult = await this.GooglrService.handleGoogleAuthWithMode(googleUser, authMode);

            if (authResult.status === "REDIRECT_TO_LOGIN") {
                return res.redirect(`${config.FRONT_END_URLS}/auth/login?error=email_already_exists`);
            }

            if (authResult.status === "REDIRECT_TO_SIGNUP") {
                return res.redirect(`${config.FRONT_END_URLS}/auth/signup?error=account_not_found`);
            }

            const user = authResult.user;

            if (!user) {
                return res.redirect(`${config.FRONT_END_URLS}/auth/login?error=authentication_failed`);
            }

            //wrong with import
            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            res.cookie(
                "accessToken",
                accessToken,
                accessCookieOptions,
            )

            res.cookie(
                "refreshToken",
                refreshToken,
                refreshCookieOptions
            );

            return res.redirect(
                `${config.FRONT_END_URLS}/users/resumes`
            );
        } catch (error) {
            next(error)
        }
    }
}

export default GoogleController;