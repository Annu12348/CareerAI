import { config } from "../config.js";

const isProduction = config.NODE_ENV === "production"

export const accessCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 1 * 60 * 1000
}

export const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    //maxAge: 7 * 24 * 60 * 60 * 1000
    maxAge: 2 * 60 * 1000
}

export const oauthStateCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
}

export const clearCookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    path: "/"
}

