import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { logout } from '../services/auth.service'
import { setClear } from '../redux/slice/authSlice'

const useLogout = () => {
    const dispatch = useDispatch()

    const logouts = async () => {
        try {
            const result = await logout();

            dispatch(setClear(null))

            router.push("/auth/login")

        } catch (error) {
            console.error("signup error:", error);
        }
    }

    return logouts
}

export default useLogout
