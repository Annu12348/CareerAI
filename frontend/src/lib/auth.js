import "server-only";
import { cookies } from "next/headers";

const REQUEST_TIMEOUT_MS = 5000;

const extractAccessTokenFromHeaders = (headers) => {
  if (!headers) return null;

  const cookieStrings =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : [headers.get("set-cookie")].filter(Boolean);

  for (const rawCookie of cookieStrings) {
    const match = rawCookie.match(/(?:^|,\s*|;\s*)accessToken=([^;]+)/);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
};

export const verifyAuthentication = async () => {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!accessToken && !refreshToken) {
    return null;
  }

  const backendUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";
  const cleanBackendUrl = backendUrl.replace(/\/+$/, "");

  const fetchUser = async (token) => {
    return await fetch(`${cleanBackendUrl}/users/me`, {
      method: "GET",
      headers: {
        Cookie: `accessToken=${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  };

  let response = null;

  if (accessToken) {
    try {
      response = await fetchUser(accessToken);
    } catch {
      throw new Error("Unable to connect to authentication server");
    }
  }

  if ((!accessToken || response?.status === 401) && refreshToken) {
    try {
      const refreshResponse = await fetch(`${cleanBackendUrl}/users/refresh`, {
        method: "POST",
        headers: {
          Cookie: `refreshToken=${refreshToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (refreshResponse.ok) {
        const newAccessToken = extractAccessTokenFromHeaders(
          refreshResponse.headers
        );

        if (newAccessToken) {
          response = await fetchUser(newAccessToken);
        }
      }
    } catch {
      throw new Error("Unable to refresh authentication session");
    }
  }

  if (!response || response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Authentication verification failed: ${response.status}`);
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
};