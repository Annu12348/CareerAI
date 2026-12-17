import { config } from "../config.js";

const isProduction = config.NODE_ENV === "production"

const baseCookieOptions = {
    httpOnly: true,
    secure: isProduction, // HTTPS production ke liye true, local HTTP ke liye false
    sameSite: isProduction ? "none" : "lax",
    path: "/",
};

export const accessCookieOptions = {
    ...baseCookieOptions,
    maxAge: 1 * 60 * 1000
}

export const refreshCookieOptions = {
    ...baseCookieOptions,
    //maxAge: 7 * 24 * 60 * 60 * 1000
    maxAge: 2 * 60 * 1000
}

export const oauthStateCookieOptions = {
    ...baseCookieOptions,
    maxAge: 10 * 60 * 1000,
}

export const clearCookieOptions = {
    ...baseCookieOptions,
}

