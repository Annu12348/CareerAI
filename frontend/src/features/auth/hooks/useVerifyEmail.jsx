"use client";

import { useState, useRef, useCallback } from "react";
import { accountVerify } from "../../services/auth.service";

export const useVerifyEmail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [alreadyVerified, setAlreadyVerified] = useState(false);

    const inFlightRef = useRef(false);
    const lastVerifiedTokenRef = useRef(null);

    const verifyEmail = useCallback(async (token) => {
        if (!token || typeof token !== "string") {
            setError("Verification token is missing or invalid.");
            setSuccessMessage("");
            return null;
        }

        // Duplicate concurrent request ya same token ki baar-baar call rokein
        if (inFlightRef.current || lastVerifiedTokenRef.current === token) {
            return null;
        }

        inFlightRef.current = true;
        setLoading(true);
        setError(null);
        setSuccessMessage("");

        try {
            const response = await accountVerify(token);
            const payload = response?.data?.data || {};

            lastVerifiedTokenRef.current = token;
            setAlreadyVerified(Boolean(payload.alreadyVerified));
            setSuccessMessage(
                response?.data?.message || "Email verified successfully. You can now log in."
            );

            return response?.data;
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                err?.message ||
                "Invalid or expired verification token.";
            setError(message);
            return null;
        } finally {
            inFlightRef.current = false;
            setLoading(false);
        }
    }, []);

    const resetState = useCallback(() => {
        setLoading(false);
        setError(null);
        setSuccessMessage("");
        setAlreadyVerified(false);
        inFlightRef.current = false;
        lastVerifiedTokenRef.current = null;
    }, []);

    return {
        loading,
        error,
        isError: Boolean(error),
        successMessage,
        alreadyVerified,
        verifyEmail,
        resetState,
    };
};