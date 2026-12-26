import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { logout } from '../../services/auth.service'
import { setClear } from '../../redux/slice/authSlice'
import { useRouter } from 'next/navigation'

const useLogout = () => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch()
    const router = useRouter()

    const logouts = async () => {
        if (loading) return;
        setLoading(true)

        try {
            const result = await logout();
        } catch (error) {
            console.error("signup error:", error);
        } finally {
            dispatch(setClear(null))
            router.replace("/auth/login")
            router.refresh();
            setLoading(false)
        }
    }

    return {
        logouts,
        loading
    }
}

export default useLogout
