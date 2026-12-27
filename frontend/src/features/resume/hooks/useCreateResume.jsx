import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const useCreateReasume = () => {
    const router = useRouter()
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        summary: "",

        personalInfo: {
            fullName: "",
            email: "",
            phone: "",
            location: "",

            linkedin: "",
            github: "",
            portfolio: "",

            profileImage: {
                url: "",
                fileId: "",
                filePath: "",
            },
        },

        skills: [],
        education: [],
        experience: [],

        projects: [],
        certifications: [],
        achievements: [],

        template: "",
        targetJobRole: "",
        targetJobDescription: ""
    })

    const changeHandler = (e) => {
        const { value, name } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const submitHandler = (e) => {
        e.preventDefault();
    }

    return {
        loading,
        error,
        formData,
        changeHandler, 
        submitHandler
    }
}

export default useCreateReasume
