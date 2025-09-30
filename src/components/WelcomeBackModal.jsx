import React from 'react';
import { Modal, Button, Typography } from 'antd';
import { useDispatch } from 'react-redux';
import { startNewInterview } from '../redux/interviewSlice';
import { resetCandidate } from '../redux/candidateSlice';

const { Title, Text } = Typography;

const WelcomeBackModal = ({ visible, onContinue, onRestart, candidateName }) => {
  const dispatch = useDispatch();

  const handleRestart = () => {
    dispatch(resetCandidate());     // clear candidate details
    dispatch(startNewInterview());  // reset interview properly
    onRestart();                    // call parent handler
  };

  return (
    <Modal
      title={<Title level={3} className="m-0">Welcome Back!</Title>}
      open={visible}
      footer={null}
      closable={false}
      centered
    >
      <div className="py-4">
        <Text className="text-lg">
          Hi {candidateName || 'Candidate'}! We noticed you have an incomplete interview session.
        </Text>
        <div className="mt-4 mb-6">
          <Text>
            Would you like to continue where you left off, or start a new interview?
          </Text>
        </div>
        <div className="flex gap-3 justify-end">
          <Button size="large" onClick={handleRestart}>
            Start New Interview
          </Button>
          <Button type="primary" size="large" onClick={onContinue}>
            Continue Interview
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default WelcomeBackModal;
