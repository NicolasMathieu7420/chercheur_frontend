import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type UserState = {
  value: {
    username: string;
    email: string;
    token: string | null;
    userID: string | null;
  };
};

const initialState: UserState = {
  value: {
    username: "",
    email: "",
    token: null,
    userID: null,
  },
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateUser: (state, action: PayloadAction<UserState["value"]>) => {
      state.value.username = action.payload.username;
      state.value.email = action.payload.email;
      state.value.token = action.payload.token;
      state.value.userID = action.payload.userID;
    },
    resetUser: (state) => {
      state.value.username = "";
      state.value.email = "";
      state.value.token = null;
      state.value.userID = null;
    },
  },
});

export const { updateUser, resetUser } = userSlice.actions;
export default userSlice.reducer;
