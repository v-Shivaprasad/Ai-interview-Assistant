import React, { useState, useEffect } from 'react';
import { Tabs, Layout, Typography, Button, Modal } from 'antd';
import { UserOutlined, DashboardOutlined, ReloadOutlined } from '@ant-design/icons';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { useSelector, useDispatch } from 'react-redux';
import { store, persistor } from './redux/store';
import ResumeUpload from './components/ResumeUpload';
import ChatScreen from './components/ChatScreen';
import Dashboard from './components/Dashboard';
import WelcomeBackModal from './components/WelcomeBackModal';
import { startInterview, resetInterview, startNewInterview } from './redux/interviewSlice';
import { resetCandidate } from './redux/candidateSlice';
import './App.css';

const { Header, Content } = Layout;
const { Title } = Typography;

const useAntiCheatGuards = () => {
  useEffect(() => {
    // Block common shortcuts and clipboard/context actions
    const blockKeys = (e) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC')>=0;
      const ctrl = isMac ? e.metaKey : e.ctrlKey;
      const blockedCombos = [
        ['c'], ['v'], ['x'], ['a'], ['s'], ['p'], ['u'],
      ];
      if (ctrl) {
        const k = e.key.toLowerCase();
        if (blockedCombos.some(([ch]) => ch === k)) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
      // Block F12 and Ctrl+Shift+I/J/C
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key.toUpperCase()))) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const blockContext = (e) => { e.preventDefault(); };
    const blockCopy = (e) => { e.preventDefault(); };
    const blockPaste = (e) => { e.preventDefault(); };
    const blockCut = (e) => { e.preventDefault(); };

    // Only warn on tab switch (no resets or fullscreen changes)
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        alert('Please do not switch tabs during the interview.');
      }
    };

    window.addEventListener('keydown', blockKeys, true);
    window.addEventListener('contextmenu', blockContext, true);
    window.addEventListener('copy', blockCopy, true);
    window.addEventListener('paste', blockPaste, true);
    window.addEventListener('cut', blockCut, true);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('keydown', blockKeys, true);
      window.removeEventListener('contextmenu', blockContext, true);
      window.removeEventListener('copy', blockCopy, true);
      window.removeEventListener('paste', blockPaste, true);
      window.removeEventListener('cut', blockCut, true);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
};

const IntervieweeTab = () => {
  const [showChat, setShowChat] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [hasHandledWelcome, setHasHandledWelcome] = useState(false); // 👈 NEW

  const dispatch = useDispatch();
  const candidate = useSelector((state) => state.candidate);
  const interview = useSelector((state) => state.interview);

  useAntiCheatGuards();

  useEffect(() => {
    if (
      candidate.name &&
      interview.isInterviewStarted &&
      !interview.isInterviewCompleted &&
      !hasHandledWelcome // 👈 guard prevents infinite reopen
    ) {
      setShowWelcomeModal(true);
    } else if (candidate.isComplete && !interview.isInterviewStarted) {
      setShowChat(true);
      dispatch(startInterview());
    }
  }, [candidate, interview, dispatch, hasHandledWelcome]);

  const handleResumeComplete = () => {
    setShowChat(true);
    dispatch(startInterview());
  };

  const handleContinueInterview = () => {
    setShowWelcomeModal(false);
    setShowChat(true);
    setHasHandledWelcome(true); // 👈 prevent reopening
  };

  const handleRestartInterview = () => {
    dispatch(resetInterview());
    dispatch(resetCandidate());
    setShowWelcomeModal(false);
    setShowChat(false);
    setHasHandledWelcome(false); // 👈 reset flag
  };

  const handleStartNew = () => {
    dispatch(resetInterview());
    dispatch(resetCandidate());
    setShowChat(false);
    setShowWelcomeModal(false);
    setHasHandledWelcome(false); // 👈 reset flag
  };

  // ✅ Case 1: Interview finished → show chat summary
  if (interview.isInterviewCompleted) {
    return <ChatScreen />;
  }

  // ✅ Case 2: Welcome back modal
  if (showWelcomeModal) {
    return (
      <WelcomeBackModal
        visible={showWelcomeModal}
        onContinue={handleContinueInterview}
        onRestart={handleRestartInterview}
        candidateName={candidate.name}
      />
    );
  }

  // ✅ Case 3: Active chat
  if (showChat) {
    return (
      <div>
        <div className="mb-4 flex justify-between items-center">
          <Title level={3} className="m-0">AI Interview Assistant</Title>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleStartNew}
            type="default"
          >
            Start New Interview
          </Button>
        </div>
        <ChatScreen />
      </div>
    );
  }

  // ✅ Case 4: Default → Resume upload
  return <ResumeUpload onComplete={handleResumeComplete} />;
};

const AppContent = () => {
  const tabItems = [
    {
      key: 'interviewee',
      label: (
        <span>
          <UserOutlined />
          Interviewee
        </span>
      ),
      children: <IntervieweeTab />,
    },
    {
      key: 'interviewer',
      label: (
        <span>
          <DashboardOutlined />
          Interviewer
        </span>
      ),
      children: <Dashboard />,
    },
  ];
 const [visible, setVisible] = useState(true);
  return (
    <Layout className="min-h-screen">
<Header
  style={{
    backgroundColor: '#60a5fa', // Tailwind blue-400
    paddingTop: '0.5rem',
    paddingBottom: '0.5rem',
  }}
>
  <div
    className="max-w-7xl mx-auto flex items-center justify-center"
    style={{ width: '100%' }}
  >
    <Title
      level={2}
      className="m-0"
      style={{ color: 'white', textAlign: 'center', width: '100%' }}
    >
      AI Interview Assistant
    </Title>
  </div>
</Header>
  <Modal
      title="Activate PDF Parser"
      open={visible}
      onCancel={() => setVisible(false)}
      footer={[
        <Button key="close" onClick={() => setVisible(false)}>
          Close
        </Button>,
        <Button
          key="activate"
          type="primary"
          onClick={() =>
            window.open('https://shhhhhsmaaauto.onrender.com/debug', '_blank')
          }
        >
          Activate Parser
        </Button>,
      ]}
    >
      <p>
        Please activate the PDF parser server before using the app. Click the
        button below to wake it up.
      </p>
    </Modal>

      <Content className="bg-gray-50">
        <div className="max-w-7xl mx-auto py-6">
          <Tabs
            defaultActiveKey="interviewee"
            items={tabItems}
            size="large"
            className="bg-white rounded-lg shadow-sm p-4"
          />
        </div>
      </Content>
    </Layout>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <div className="min-h-screen flex items-center justify-center">
            Loading...
          </div>
        }
        persistor={persistor}
      >
        <AppContent />
      </PersistGate>
    </Provider>
  );
};

export default App;