import React, { useState } from 'react'

const useUserProfile = () => {
    const [ error, setError ] = useState(null)
    const [ loading, setLoading ] = useState(false)

    const userProfile = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await userProfile()
      } catch (error) {
        const message =
        err?.response?.data?.message || "Failed to update profile photo";
      setError(message);
      throw err;
      } finally {
        setLoading(false)
      }
    }
    
  return {}
}

export default useUserProfile
