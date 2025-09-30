# AI-Powered Interview Assistant

A comprehensive single-page React application that serves as an AI-powered interview assistant with dual functionality for both interviewees and interviewers.

## 🚀 Features

### Interviewee Experience
- **Resume Upload & Parsing**: Upload PDF resumes with automatic text extraction and contact info parsing
- **AI-Powered Interview**: 6 questions with progressive difficulty (2 Easy → 2 Medium → 2 Hard)
- **Smart Timer System**: 
  - Easy: 20 seconds
  - Medium: 60 seconds  
  - Hard: 120 seconds
- **Real-time AI Evaluation**: Instant scoring and feedback for each answer
- **Session Persistence**: Resume interrupted interviews with a welcome back modal

### Interviewer Dashboard
- **Candidate Management**: View all candidates with search and sort functionality
- **Detailed Profiles**: Complete interview history, scores, and AI summaries
- **Performance Analytics**: Overall scores and feedback tracking
- **Responsive Design**: Works seamlessly on all devices

## 🛠 Tech Stack

- **Frontend**: React 18 + Vite
- **State Management**: Redux Toolkit + redux-persist
- **UI Library**: Ant Design
- **AI Integration**: Google Gemini API,Llama-3
- **File Processing**: python backend
- **Styling**: CSS3 + Ant Design components

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd ai-interview-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Gemini API key:
   ```
   VITE_GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔑 Getting a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key to your `.env` file

## 🔑 Getting a Gemini API Key

1. Visit [Groq](https://console.groq.com/keys)
2. Sign in with your  account
3. Create a new API key
4. Copy the key to your `.env` file


## 🏗 Project Structure

```
src/
├── components/
│   ├── ResumeUpload.jsx      # Resume upload and parsing
│   ├── ChatScreen.jsx        # Interview chat interface
│   ├── Timer.jsx            # Question timer component
│   ├── WelcomeBackModal.jsx # Session restoration modal
│   ├── Dashboard.jsx        # Interviewer dashboard
│   └── CandidateDetail.jsx  # Detailed candidate view
├── redux/
│   ├── store.js            # Redux store configuration
│   ├── candidateSlice.js   # Candidate data management
│   ├── interviewSlice.js   # Interview state management
│   └── dashboardSlice.js   # Dashboard data management
├── utils/
│   ├── resumeParser.js     # PDF text extraction utilities
│   └── geminiAPI.js        # AI API integration
├── App.jsx                 # Main application component
├── App.css                 # Global styles
└── main.jsx               # Application entry point
```

## 🎯 Key Features Explained

### Redux State Management
- **candidateSlice**: Manages candidate personal information and resume data
- **interviewSlice**: Handles interview flow, questions, answers, and timing
- **dashboardSlice**: Manages candidate list, search, and sorting

### AI Integration
- **Question Generation**: Dynamic questions based on resume content and difficulty
- **Answer Evaluation**: Real-time scoring with constructive feedback
- **Summary Generation**: Comprehensive interview summaries with overall scoring

### Persistence
- **redux-persist**: Automatic state persistence to localStorage
- **Session Recovery**: Smart detection of incomplete interviews
- **Data Safety**: Ensures no interview progress is lost

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach with breakpoints for all devices
- **Modern Interface**: Clean, professional design with smooth animations
- **Accessibility**: Keyboard navigation and screen reader support
- **Real-time Feedback**: Live timer updates and instant visual feedback

## 🚀 Deployment

The application is ready for deployment to platforms like:
- Vercel
- Netlify  
- Heroku
- Any static hosting service

Build for production:
```bash
npm run build
```

## 📝 Usage

### For Interviewees
1. Navigate to the **Interviewee** tab
2. Upload your PDF resume
3. Confirm your contact information
4. Start the interview and answer 6 progressive questions
5. View your final score and AI-generated summary

### For Interviewers
1. Navigate to the **Interviewer** tab
2. Browse all completed interviews
3. Search and sort candidates
4. Click "View Details" to see complete interview history
5. Review AI feedback and overall performance

## 🔧 Configuration

### Timer Settings
Modify question timers in `src/redux/interviewSlice.js`:
```javascript
// Current settings: Easy: 20s, Medium: 60s, Hard: 120s
```

### Question Difficulty
Adjust the difficulty progression in the same file:
```javascript
difficulty: ['easy', 'easy', 'medium', 'medium', 'hard', 'hard']
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the code comments for implementation details

## 🏆 Demo

Experience the live demo: [AI Interview Assistant](your-deployed-url-here)

---

Built with ❤️ using React, Redux, and AI technology to revolutionize the interview process.