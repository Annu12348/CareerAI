"use client"

import { useState } from "react"
import { userProfile } from "../../services/auth.service"
import { useDispatch } from "react-redux"
import { updateUser } from "../../redux/slice/authSlice"

const useUserProfile = () => {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()

  const userProfileImage = async (file) => {
    setLoading(true)
    setError(null)

    try {
      const response = await userProfile(file)
      const profileImage = response.data.data.profileImage
      dispatch(updateUser({profileImage}))
      return profileImage;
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
