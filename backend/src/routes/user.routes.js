import express from "express";
import userController from "../controller/user.controller.js";
import { forgetPasswordValidation, loginValidator, registerValidator, resendVerificationValidator, resetPasswordValidator, verifyEmailValidator, verifyOtpValidation } from "../middleware/validator/user.validator.js";
import { errorValidator } from "../middleware/error.validator.js";
import { forgetPasswordLimiter, loginRateLimiter, registerRateLimiter, resendVerificationLimiter, verifyEmailLimiter, verifyOtpLimiter } from "../middleware/rateLimiter.middleware.js";
import { authenticationUser } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
const router = express.Router();

const userControllers = new userController()

router.post(
    "/register",
    registerRateLimiter,
    registerValidator,
    errorValidator,
    userControllers.register.bind(userControllers)
)

router.post(
    "/login",
    //loginRateLimiter,
    loginValidator,
    errorValidator,
    userControllers.login.bind(userControllers)
)

router.post(
    "/refresh",
    userControllers.refresh.bind(userControllers)
)

router.post(
    "/forget-password",
    forgetPasswordLimiter,
    forgetPasswordValidation,
    errorValidator,
    userControllers.forgetPassword.bind(userControllers)
)

router.post(
    "/otp-verify",
    verifyOtpLimiter,
    verifyOtpValidation,
    errorValidator,
    userControllers.otpVerify.bind(userControllers)
)

router.post(
    "/reset-password",
    resetPasswordValidator,
    errorValidator,
    userControllers.updatePasswordByEmail.bind(userControllers)
)

router.patch(
    "/profile-image",
    authenticationUser,
    upload.single("image"),
    userControllers.updateProfileImage.bind(userControllers)
)

router.get(
    "/me",
    userControllers.protectedRoutes.bind(userControllers)
)

router.post(
    "/verify-email",
    verifyEmailLimiter,
    verifyEmailValidator,
    errorValidator,
    userControllers.verifyEmail.bind(userControllers)
)

router.post(
    "/resend-verification",
    resendVerificationLimiter,
    resendVerificationValidator,
    errorValidator,
    userControllers.resendVerification.bind(userControllers)
);

router.post(
    "/logout",
    authenticationUser,
    userControllers.logout.bind(userControllers)
)

export default router;
