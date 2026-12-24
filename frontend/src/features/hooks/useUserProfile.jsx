"use client"

import { useState } from "react"
import { userProfile } from "../services/auth.service"

const useUserProfile = () => {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const userProfileImage = async (file) => {
    setLoading(true)
    setError(null)

    try {
      const response = await userProfile(file)
      console.log(response?.data ?? response)
      return response?.data ?? response;
    } catch (err) {
      const message =
        err?.response?.data?.message || "Failed to update profile photo"
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    userProfileImage,
    loading,
    error,
  }
}

export default useUserProfile;

//4:00 to 6:00
