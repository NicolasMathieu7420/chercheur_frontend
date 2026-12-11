import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type QuizState = {
  value: {
    quiz: string|null;
  };
};

const initialState: QuizState = {
  value: {
    quiz: null,
  },
};

export const quizSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {
    setQuiz: (state, action: PayloadAction<string>) => {
      state.value.quiz = action.payload;
    },
    resetQuiz: (state) => {
      state.value.quiz = null;
    },
  },
});

export const { setQuiz, resetQuiz } = quizSlice.actions;
export default quizSlice.reducer;
