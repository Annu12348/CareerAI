/*"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { protectedRoutesUrl } from "../services/auth.service";

const isDev = process.env.NODE_ENV === "development";

const useProtectedRoutes = () => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const handleProtectedRoutes = useCallback(async () => {
        try {
            if (isMountedRef.current) {
                setLoading(true);
                setError(null);
            }

            const res = await protectedRoutesUrl();

            if (!res?.data?.success || !res?.data?.data) {
                throw new Error(
                    res?.data?.message || "Authentication verification failed"
                );
            }

            if (isDev && res.data.message) {
                console.log(res.data.message);
            }

            return res.data.message;
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                err?.message ||
                "Unable to verify authentication";

            if (isMountedRef.current) {
                setError(message);
            }

            throw err;
        } finally {
            if (isMountedRef.current) {
                setLoading(false);
            }
        }
    }, [dispatch]);

    return {
        handleProtectedRoutes,
        loading,
        error,
    };
};

export default useProtectedRoutes;*/