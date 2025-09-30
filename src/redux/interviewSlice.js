import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentQuestionIndex: 0,
  questions: [],
  answers: [],
  scores: [],
  feedback: [],
  isInterviewStarted: false,
  isInterviewCompleted: false,
  currentTimer: 0,
  timerActive: false,
  finalScore: null,
  finalSummary: '',
  difficulty: ['easy', 'easy', 'medium', 'medium', 'hard', 'hard'],
  interviewHistory: [] // ✅ keep all completed interviews
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state) => {
      state.isInterviewStarted = true;
      state.currentQuestionIndex = 0;
      state.questions = [];
      state.answers = [];
      state.scores = [];
      state.feedback = [];
      state.isInterviewCompleted = false;
      state.currentTimer = 0;
      state.timerActive = false;
      state.finalScore = null;
      state.finalSummary = '';
    },
    setCurrentQuestion: (state, action) => {
      state.questions[state.currentQuestionIndex] = action.payload;
    },
    submitAnswer: (state, action) => {
      const { answer, score, feedback } = action.payload;
      state.answers[state.currentQuestionIndex] = answer;
      state.scores[state.currentQuestionIndex] = score;
      state.feedback[state.currentQuestionIndex] = feedback;
    },
    nextQuestion: (state) => {
      if (state.currentQuestionIndex < 5) {
        state.currentQuestionIndex++;
      } else {
        state.isInterviewCompleted = true;
      }
    },
    setTimer: (state, action) => {
      state.currentTimer = action.payload;
    },
    startTimer: (state) => {
      state.timerActive = true;
    },
    stopTimer: (state) => {
      state.timerActive = false;
    },
    decrementTimer: (state) => {
      if (state.currentTimer > 0) {
        state.currentTimer--;
      }
    },
    setFinalResults: (state, action) => {
      state.finalScore = action.payload.score;
      state.finalSummary = action.payload.summary;
      state.isInterviewCompleted = true;
    },
    saveCurrentInterview: (state) => {
      if (state.questions.length > 0) {
        state.interviewHistory.push({
          questions: state.questions,
          answers: state.answers,
          scores: state.scores,
          feedback: state.feedback,
          finalScore: state.finalScore,
          finalSummary: state.finalSummary
        });
      }
    },
    startNewInterview: (state) => {
      // Save previous
      if (state.questions.length > 0) {
        state.interviewHistory.push({
          questions: state.questions,
          answers: state.answers,
          scores: state.scores,
          feedback: state.feedback,
          finalScore: state.finalScore,
          finalSummary: state.finalSummary
        });
      }

      // Reset
      state.currentQuestionIndex = 0;
      state.questions = [];
      state.answers = [];
      state.scores = [];
      state.feedback = [];
      state.isInterviewStarted = true;
      state.isInterviewCompleted = false;
      state.currentTimer = 0;
      state.timerActive = false;
      state.finalScore = null;
      state.finalSummary = '';
    },
    resetInterview: (state) => {
      state.currentQuestionIndex = 0;
      state.questions = [];
      state.answers = [];
      state.scores = [];
      state.feedback = [];
      state.isInterviewStarted = false;
      state.isInterviewCompleted = false;
      state.currentTimer = 0;
      state.timerActive = false;
      state.finalScore = null;
      state.finalSummary = '';
      // ⚠️ Keep interviewHistory intact
    }
  }
});

export const {
  startInterview,
  setCurrentQuestion,
  submitAnswer,
  nextQuestion,
  setTimer,
  startTimer,
  stopTimer,
  decrementTimer,
  setFinalResults,
  saveCurrentInterview,
  startNewInterview,
  resetInterview
} = interviewSlice.actions;

export default interviewSlice.reducer;
