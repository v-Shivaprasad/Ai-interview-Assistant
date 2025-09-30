import React, { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, message, Typography, Tag, Spin } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { 
  setCurrentQuestion, 
  submitAnswer, 
  nextQuestion, 
  setTimer, 
  startTimer, 
  stopTimer,
  setFinalResults,
  startNewInterview
} from '../redux/interviewSlice';
import { addCandidate } from '../redux/dashboardSlice';
import { generateQuestions, evaluateAnswer, generateSummary } from '../utils/geminiAPI';
import Timer from './Timer';

const { TextArea } = Input;
const { Text, Title } = Typography;

const ChatScreen = () => {
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const chatEndRef = useRef(null);

  const dispatch = useDispatch();
  const interview = useSelector(state => state.interview);
  const candidate = useSelector(state => state.candidate);

  // Map question index to a balanced category plan
  const categoryPlan = ['personal', 'technical', 'project', 'technical', 'project', 'personal'];
  const getCategoryForIndex = (index) => categoryPlan[index] || 'technical';

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [interview.questions, interview.answers]);

  useEffect(() => {
    if (interview.isInterviewStarted && !interview.questions[interview.currentQuestionIndex]) {
      loadNextQuestion();
    }
  }, [interview.currentQuestionIndex, interview.isInterviewStarted]);

  const loadNextQuestion = async () => {
    setLoading(true);
    setLoadingMessage('Generating your next question...');
    try {
      const difficulty = interview.difficulty[interview.currentQuestionIndex];
      const category = getCategoryForIndex(interview.currentQuestionIndex);
      const question = await generateQuestions(difficulty, candidate.resumeText || '', category);
      dispatch(setCurrentQuestion(question));

      const timerDuration = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 60 : 120;
      dispatch(setTimer(timerDuration));
      dispatch(startTimer());
    } catch (error) {
      message.error('Failed to generate question. Please try again.');
      console.error('Question generation error:', error);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      message.warning('Please provide an answer before submitting.');
      return;
    }

    dispatch(stopTimer());
    setLoading(true);
    setLoadingMessage('Evaluating your answer...');

    try {
      const question = interview.questions[interview.currentQuestionIndex];
      const evaluation = await evaluateAnswer(question, currentAnswer);

      // Prepare updated arrays to ensure latest answer is included
      const updatedAnswers = [...interview.answers];
      const updatedScores = [...interview.scores];
      const updatedFeedback = [...interview.feedback];
      updatedAnswers[interview.currentQuestionIndex] = currentAnswer;
      updatedScores[interview.currentQuestionIndex] = evaluation.score;
      updatedFeedback[interview.currentQuestionIndex] = evaluation.feedback;

      // Update Redux state
      dispatch(submitAnswer({
        answer: currentAnswer,
        score: evaluation.score,
        feedback: evaluation.feedback
      }));

      setCurrentAnswer('');

      if (interview.currentQuestionIndex < 5) {
        dispatch(nextQuestion());
      } else {
        await completeInterview(interview.questions, updatedAnswers, updatedScores, updatedFeedback);
      }
    } catch (error) {
      message.error('Failed to evaluate answer. Please try again.');
      console.error('Answer evaluation error:', error);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const completeInterview = async (questions, answers, scores, feedback) => {
    setLoadingMessage('Generating your final summary...');
    try {
      const summary = await generateSummary(
        questions,
        answers,
        scores
      );

      dispatch(setFinalResults(summary));

      dispatch(addCandidate({
        ...candidate,
        finalScore: summary.score,
        finalSummary: summary.summary,
        questions,
        answers,
        scores,
        feedback,
        status: 'Completed'
      }));

      message.success('Interview completed successfully!');
    } catch (error) {
      message.error('Failed to generate summary.');
      console.error('Summary generation error:', error);
    } finally {
      setLoadingMessage('');
    }
  };

  const handleTimeUp = () => {
    if (currentAnswer.trim()) {
      handleSubmitAnswer();
    } else {
      // Prepare updated arrays for time-out case
      const updatedAnswers = [...interview.answers];
      const updatedScores = [...interview.scores];
      const updatedFeedback = [...interview.feedback];
      updatedAnswers[interview.currentQuestionIndex] = 'No answer provided (time expired)';
      updatedScores[interview.currentQuestionIndex] = 0;
      updatedFeedback[interview.currentQuestionIndex] = 'Time expired without providing an answer.';

      dispatch(submitAnswer({
        answer: 'No answer provided (time expired)',
        score: 0,
        feedback: 'Time expired without providing an answer.'
      }));

      setCurrentAnswer('');

      if (interview.currentQuestionIndex < 5) {
        dispatch(nextQuestion());
      } else {
        completeInterview(interview.questions, updatedAnswers, updatedScores, updatedFeedback);
      }
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'green';
      case 'medium': return 'orange';
      case 'hard': return 'red';
      default: return 'blue';
    }
  };

  const handleStartNewInterview = () => {
    dispatch(startNewInterview());
    setCurrentAnswer('');
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {interview.isInterviewCompleted && (
        <Card className="text-center mb-6">
          <Title level={2}>Interview Completed! 🎉</Title>
          <div className="mb-6">
            <Text className="text-lg">Final Score: </Text>
            <span className={`text-2xl font-bold ${interview.finalScore >= 80 ? 'text-green-600' : interview.finalScore >= 60 ? 'text-orange-600' : 'text-red-600'}`}>
              {interview.finalScore}/100
            </span>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <Title level={4}>Summary</Title>
            <Text>{interview.finalSummary}</Text>
          </div>
          <Button type="primary" size="large" onClick={handleStartNewInterview}>
            Start New Interview
          </Button>
        </Card>
      )}

      {interview.isInterviewStarted && !interview.isInterviewCompleted && (
        <>
          <div className="flex flex-col gap-6">
            {/* Previous Q&A Panel (Top) */}
            <div>
              <Card title="Previous Q&A" className="h-full">
                <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                  {interview.questions
                    .slice(0, interview.currentQuestionIndex)
                    .map((q, idx) => (
                      <div key={idx} className="border rounded-lg p-3 bg-white shadow-sm">
                        <div className="flex items-start gap-2 mb-2">
                          <Tag color={getDifficultyColor(interview.difficulty[idx])}>
                            {interview.difficulty[idx]?.toUpperCase()}
                          </Tag>
                          <div className="flex-1">
                            <Text strong className="chat-q">Question {idx + 1}</Text>
                            <div className="mt-1 text-gray-800 chat-q">{q}</div>
                          </div>
                        </div>

                        {interview.answers[idx] && (
                          <div className="bg-gray-50 rounded p-3 mb-2">
                            <Text strong className="chat-a">You:</Text>
                            <div className="mt-1 chat-a">{interview.answers[idx]}</div>
                          </div>
                        )}

                        {interview.feedback[idx] && (
                          <div className="flex items-center justify-between mt-1">
                            <Tag color={interview.scores[idx] >= 80 ? 'green' : interview.scores[idx] >= 60 ? 'orange' : 'red'}>
                              Score: {interview.scores[idx]}/100
                            </Tag>
                            <Text className="text-gray-700 chat-fb">{interview.feedback[idx]}</Text>
                          </div>
                        )}
                      </div>
                    ))}

                  {interview.currentQuestionIndex === 0 && (
                    <div className="text-gray-500 text-center py-6">No previous Q&A yet</div>
                  )}
                </div>
              </Card>
            </div>

            {/* Current Question Panel (Bottom) */}
            <div>
              <Card className="mb-4">
                <div className="mb-4 flex justify-between items-center">
                  <Title level={4} className="m-0">Question {interview.currentQuestionIndex + 1} of 6</Title>
                  <Tag color={getDifficultyColor(interview.difficulty[interview.currentQuestionIndex])}>
                    {interview.difficulty[interview.currentQuestionIndex]?.toUpperCase()}
                  </Tag>
                </div>
                <Timer onTimeUp={handleTimeUp} />

                <div className="bg-blue-50 rounded-lg p-4 border mb-4">
                  <Text strong className="text-blue-800 chat-q">AI Interviewer:</Text>
                  <div className="mt-2 chat-q">{interview.questions[interview.currentQuestionIndex]}</div>
                </div>

                {loading && (
                  <div className="flex items-center justify-center py-4">
                    <Spin size="large" />
                    <Text className="ml-3">{loadingMessage}</Text>
                  </div>
                )}

                <div className="answer-input">
                  <TextArea
                    rows={4}
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Type your answer here..."
                    className="mb-3"
                    disabled={loading}
                    onPaste={(e) => e.preventDefault()}
                    onCopy={(e) => e.preventDefault()}
                    onCut={(e) => e.preventDefault()}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="primary"
                      icon={<SendOutlined />}
                      onClick={handleSubmitAnswer}
                      loading={loading}
                      size="large"
                    >
                      Submit Answer
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div ref={chatEndRef} />
        </>
      )}
    </div>
  );
};

export default ChatScreen;
