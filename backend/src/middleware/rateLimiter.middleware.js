import rateLimit from "express-rate-limit";

export const registerRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: "Too many accounts created from this IP, please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false
})

export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,

    message: {
        success: false,
        message: "Too many login attempts from this IP, please try again after 15 minutes."
    },

    standardHeaders: true,
    legacyHeaders: false
})

export const forgetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,

    message: {
        success: false,
        message: "Too many password reset requests. Please try again later."
    },

    standardHeaders: true,
    legacyHeaders: false
})

export const verifyOtpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,

    message: {
        success: false,
        message: "Too many OTP verification attempts. Please try again later."
    },

    standardHeaders: true,
    legacyHeaders: false
})

export const resendVerificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 3,

    message: {
        success: false,
        message: "Too many verification email requests. Please try again after 15 minutes.",
    },

    standardHeaders: true,
    legacyHeaders: false
})

export const verifyEmailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 10,
    message: {
      success: false,
      message: "Too many verification attempts. Please try again later.",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });