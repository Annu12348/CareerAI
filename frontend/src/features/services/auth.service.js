import instance from "../../lib/axios/client"

export const signupApi = async (data) => {
    return await instance.post("/users/register", data, {
        withCredentials: true
    })
}

export const loginApi = async (data) => {
    return await instance.post("/users/login", data, {
        withCredentials: true
    })
}

export const forgetPassword = async (email) => {
    return await instance.post("/users/forget-password", { email }, {
        withCredentials: true
    })
}

export const verifyOtpApi = async (email, otp) => {
    return await instance.post("/users/otp-verify", { email, otp }, {
        withCredentials: true
    })
}

export const resetPassword = async (password) => {
    return await instance.post("/users/reset-password", password, {
        withCredentials: true
    })
}

export const getGoogleSignupUrl = async () => {
    return await instance.get("/users/google/signup", {
        withCredentials: true
    })
}

export const getGoogleLoginUrl = async () => {
    return await instance.get("/users/google/login", {
        withCredentials: true
    })
}

export const getGithubSignupUrl = async () => {
    return await instance.get("/users/github/signup", {
        withCredentials: true
    })
}

export const getGithubLoginUrl = async () => {
    return await instance.get("/users/github/login", {
        withCredentials: true
    })
}

export const protectedRoutesUrl = async () => {
    return await instance.get("/users/me", {
        withCredentials: true
    })
}

export const refreshTokenUrl = async () => {
    return await instance.post("/users/refresh", {}, {
        withCredentials: true
    })
}

export const accountVerify = async (token) => {
    return await instance.post("/users/verify-email", { token })
}

export const resendVerification = async (email) => {
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
        throw new Error("Email is required to resend verification link.");
    }

    return await instance.post("/users/resend-verification", {email:normalizedEmail})
}

export const logout = async () => {
    return await instance.post("/users/logout")
}

export const userProfile = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    return await instance.patch("/users/profile-image", formData)
}
