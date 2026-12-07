import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserState = {
  value: {
    firstname: string;
    lastname: string;
    email: string;
    token: string | null;
    userID: string | null;
  };
};

const initialState: UserState = {
  value: { firstname: '', lastname: '', email: '', token:null, userID:null },
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updateUser: (state, action: PayloadAction<UserState['value']>) => {
      state.value.firstname = action.payload.firstname;
      state.value.lastname = action.payload.lastname;
      state.value.email = action.payload.email;
      state.value.token = action.payload.token;
      state.value.userID = action.payload.userID;
    },
    resetUser: (state, action) => {
      state.value.firstname = '';
      state.value.lastname = '';
      state.value.email = '';
      state.value.token = null;
      state.value.userID = null;
    },

  },
});

export const { updateUser, resetUser } = userSlice.actions;
export default userSlice.reducer;
