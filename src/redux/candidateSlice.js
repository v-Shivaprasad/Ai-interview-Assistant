import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  name: '',
  email: '',
  phone: '',
  resumeText: '',      // full text from PDF
  parsedResume: null,  // skills, projects, etc. (Gemini output)
  resumeFile: null,    // file object if needed
  isComplete: false    // marks if candidate has completed interview/resume parsing
};

const candidateSlice = createSlice({
  name: 'candidate',
  initialState,
  reducers: {
    setCandidateInfo: (state, action) => {
      // Merge only name, email, phone
      const { name, email, phone } = action.payload;
      state.name = name || state.name;
      state.email = email || state.email;
      state.phone = phone || state.phone;
    },
    setParsedResume: (state, action) => {
      state.parsedResume = action.payload;
    },
    setResumeText: (state, action) => {
      state.resumeText = action.payload;
    },
    setResumeFile: (state, action) => {
      state.resumeFile = action.payload;
    },
    markComplete: (state) => {
      state.isComplete = true;
    },
    resetCandidate: () => initialState
  }
});

export const { 
  setCandidateInfo, 
  setParsedResume, 
  setResumeText, 
  setResumeFile, 
  markComplete, 
  resetCandidate 
} = candidateSlice.actions;

export default candidateSlice.reducer;
