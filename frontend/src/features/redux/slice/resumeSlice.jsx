import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    resumes: []
}

export const ResumeSlice = createSlice({
    name: "Resume",
    initialState,
    reducers: {
        setResumes: (state, action) => {
            state.resumes = action.payload
        },

        addResumes: (state, action) => {
            state.resumes.push(action.payload)
        },

        resumesClear: (state, action) => {
            state.resumes = null
        }
    }
})

export const { setResumes, addResumes, resumesClear } = ResumeSlice.actions;
export default ResumeSlice.reducer