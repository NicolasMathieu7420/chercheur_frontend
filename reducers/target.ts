import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type TargetState = {
  value: {
    target: string;
  };
};

const initialState: TargetState = {
  value: {
    target: "",
  },
};

export const targetSlice = createSlice({
  name: "target",
  initialState,
  reducers: {
    setTarget: (state, action: PayloadAction<string>) => {
      state.value.target = action.payload;
    },
    resetTarget: (state) => {
      state.value.target = "";
    },
  },
});

export const { setTarget, resetTarget } = targetSlice.actions;
export default targetSlice.reducer;
