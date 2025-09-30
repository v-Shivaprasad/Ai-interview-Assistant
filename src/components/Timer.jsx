import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Progress } from 'antd';
import { decrementTimer, stopTimer } from '../redux/interviewSlice';

const Timer = ({ onTimeUp }) => {
  const dispatch = useDispatch();
  const { currentTimer, timerActive, currentQuestionIndex, difficulty } = useSelector(state => state.interview);
  
  const getMaxTime = (level) => {
    switch (level) {
      case 'easy': return 20;
      case 'medium': return 60;
      case 'hard': return 120;
      default: return 60;
    }
  };

  const maxTime = getMaxTime(difficulty[currentQuestionIndex]);
  const percent = (currentTimer / maxTime) * 100;
  
  useEffect(() => {
    let interval;
    
    if (timerActive && currentTimer > 0) {
      interval = setInterval(() => {
        dispatch(decrementTimer());
      }, 1000);
    } else if (currentTimer === 0 && timerActive) {
      dispatch(stopTimer());
      onTimeUp();
    }
    
    return () => clearInterval(interval);
  }, [currentTimer, timerActive, dispatch, onTimeUp]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getStrokeColor = () => {
    if (percent > 50) return '#52c41a';
    if (percent > 25) return '#faad14';
    return '#f5222d';
  };

  return (
    <div className="timer-container mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">Time Remaining</span>
        <span className={`font-mono text-lg ${currentTimer <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
          {formatTime(currentTimer)}
        </span>
      </div>
      <Progress 
        percent={percent} 
        showInfo={false}
        strokeColor={getStrokeColor()}
        trailColor="#f0f0f0"
      />
    </div>
  );
};

export default Timer;