"use client"

import React, { useCallback, useState } from 'react'
import { protectedRoutesUrl } from '../services/auth.service';

const useProtectedRoutes = () => {
    const [ loading, setLoading ] = useState(false)
    const [ error, setError ] = useState(null)

    const handleProtectedRoutes = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const res = await protectedRoutesUrl();

            if (!res?.data?.success || !res?.data?.data) {
                throw new Error(res?.data?.message || "Authentication verification failed")
            }

            const msg = res.data.message;
            
            return msg;
        } catch (err) {
            const message = err?.response?.data?.message || err?.message || "Unable to verify authentication";

            setError(message);

            throw err;

        } finally {
            setLoading(false)
        }
    }, [])

    return {
        handleProtectedRoutes,
        loading, 
        error
    };
}

export default useProtectedRoutes;
