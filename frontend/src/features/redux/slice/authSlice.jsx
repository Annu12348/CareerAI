import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
}

export const AuthSlice = createSlice({
  name: "Auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },

    updateUser: (state, action) => {
      if (!state.user || !action.payload) return;

      const payload = action.payload;

      state.user = {
        ...state.user,
        ...payload,
        profileImage: payload.profileImage 
        ? {
          ...(state.user.profileImage || {}),
          ...payload.profileImage
        }
        : state.user.profileImage
      }
    },

    setClear: (state) => {
      state.user = null;
    },
  },
});

// Action creators are generated for each case reducer function
export const { setUser, updateUser, setClear } = AuthSlice.actions;
export default AuthSlice.reducer;