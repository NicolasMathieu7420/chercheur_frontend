import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type MoonState = {
  value: {
    moon: any|null;
  };
};

const initialState: MoonState = {
  value: {
    moon: null,
  },
};

export const moonSlice = createSlice({
  name: "moon",
  initialState,
  reducers: {
    setMoon: (state, action: PayloadAction<any>) => {
      state.value.moon = action.payload;
    },
    resetMoon: (state) => {
      state.value.moon = null;
    },
  },
});

export const { setMoon, resetMoon } = moonSlice.actions;
export default moonSlice.reducer;
