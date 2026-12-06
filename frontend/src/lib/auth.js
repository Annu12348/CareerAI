import "server-only"
import { cookies } from "next/headers"

export const verifyAuthentication = async () => {
    const cookieStore = await cookies()

    const accessToken = cookieStore.get("accessToken")?.value;
    const refreshToken = cookieStore.get("refreshToken")?.value;

    const backendUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!backendUrl) {
        throw new Error("BACKEND_URL is not configured");
    }

    const cleanBackendUrl = backendUrl.replace(/\/+$/, "");

    const fetchUser = async (token) => {
        return await fetch(`${cleanBackendUrl}/users/me`, {
            method: "GET",
            headers: {
                Cookie: `accessToken=${token}`,
            },
            cache: "no-store"
        })
    }

    let response = null;

    // 1. Pehle access token se try karein
    if (accessToken) {
        try {
            response = await fetchUser(accessToken);
        } catch (error) {
            throw new Error("Unable to connect to authentication server");
        }
    }

    // 2. Agar access token expire (401) ho gaya aur refresh token available hai
    if ((!accessToken || response?.status === 401) && refreshToken) {
        try {
            const refreshResponse = await fetch(`${cleanBackendUrl}/users/refresh`, {
                method: "POST",
                headers: {
                    Cookie: `refreshToken=${refreshToken}`,
                },
                cache: "no-store"
            });

            if (refreshResponse.ok) {
                // Backend res.cookie bhej raha hai, isiliye Set-Cookie header se naya access token extract karein
                const setCookieHeader = refreshResponse.headers.get("set-cookie");
                let newAccessToken = null;

                if (setCookieHeader) {
                    const match = setCookieHeader.match(/accessToken=([^;]+)/);
                    if (match) {
                        newAccessToken = match[1];
                    }
                }

                if (newAccessToken) {
                    // Naye token ke sath /users/me ko dobara fetch karein
                    response = await fetchUser(newAccessToken);
                }
            }
        } catch (error) {
            return null;
        }
    }

    if (!response || response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            `Authentication verification failed: ${response.status}`
        );
    }

    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid authentication API response");
    }

    if (
        !result?.success ||
        !result?.data ||
        typeof result.data !== "object" ||
        Array.isArray(result.data)
    ) {
        throw new Error("Invalid authenticated user response");
    }

    return result.data;
}