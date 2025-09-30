import React from 'react';
import { Modal, Typography, Descriptions, Tag, Card, Timeline, Progress } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, FileTextOutlined, TrophyOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const CandidateDetail = ({ candidate, visible, onClose }) => {
  if (!candidate) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#faad14';
    return '#f5222d';
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'green';
      case 'medium': return 'orange';
      case 'hard': return 'red';
      default: return 'blue';
    }
  };

  const skills = candidate.parsedResume?.skills || {};

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <UserOutlined />
          <span>Candidate Profile: {candidate.name}</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={900}
      footer={null}
      className="candidate-detail-modal"
    >
      <div className="space-y-6">
        {/* Basic Information */}
        <Card size="small" title="Contact Information">
          <Descriptions column={1} size="small">
            <Descriptions.Item label={<span><UserOutlined className="mr-1" />Name</span>}>
              {candidate.name}
            </Descriptions.Item>
            <Descriptions.Item label={<span><MailOutlined className="mr-1" />Email</span>}>
              {candidate.email}
            </Descriptions.Item>
            <Descriptions.Item label={<span><PhoneOutlined className="mr-1" />Phone</span>}>
              {candidate.phone}
            </Descriptions.Item>
            <Descriptions.Item label={<span><FileTextOutlined className="mr-1" />Resume</span>}>
              {candidate.resumeFile?.name || 'Resume uploaded'}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Skills */}
        <Card size="small" title="Skills">
          {Object.keys(skills).length ? (
            <div className="flex flex-wrap gap-2">
              {Object.entries(skills)
                .sort((a, b) => b[1] - a[1])
                .map(([skill, score]) => (
                  <Tag key={skill} color={score >= 80 ? 'green' : score >= 60 ? 'orange' : 'blue'}>
                    {skill}: {score}
                  </Tag>
                ))}
            </div>
          ) : (
            <Text type="secondary">No skills parsed.</Text>
          )}
        </Card>

        {/* Overall Score */}
        <Card size="small" title={<span><TrophyOutlined className="mr-1" />Overall Performance</span>}>
          <div className="flex items-center gap-4 mb-4">
            <div>
              <Text strong className="text-lg">Final Score: </Text>
              <Tag color={candidate.finalScore >= 80 ? 'green' : candidate.finalScore >= 60 ? 'orange' : 'red'} 
                   className="text-lg px-3 py-1">
                {candidate.finalScore}/100
              </Tag>
            </div>
            <Progress 
              percent={candidate.finalScore} 
              strokeColor={getScoreColor(candidate.finalScore)}
              className="flex-1"
            />
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <Title level={5} className="mb-2">AI Summary</Title>
            <Paragraph>{candidate.finalSummary}</Paragraph>
          </div>
        </Card>

        {/* Interview History */}
        <Card size="small" title="Interview Questions & Answers">
          <Timeline
            items={candidate.questions?.map((question, index) => ({
              color: candidate.scores?.[index] >= 80 ? 'green' : candidate.scores?.[index] >= 60 ? 'orange' : 'red',
              children: (
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Tag color={getDifficultyColor(['easy', 'easy', 'medium', 'medium', 'hard', 'hard'][index])}>
                      {['easy', 'easy', 'medium', 'medium', 'hard', 'hard'][index]?.toUpperCase()}
                    </Tag>
                    <div className="flex-1">
                      <Title level={5} className="mb-1">Question {index + 1}</Title>
                      <Text>{question}</Text>
                    </div>
                  </div>
                  
                  <div className="ml-4 pl-4 border-l-2 border-gray-200">
                    <Title level={5} className="mb-1">Answer</Title>
                    <Paragraph className="mb-2">{candidate.answers?.[index]}</Paragraph>
                    
                    <div className="flex items-center gap-4 mb-2">
                      <Tag color={candidate.scores?.[index] >= 80 ? 'green' : candidate.scores?.[index] >= 60 ? 'orange' : 'red'}>
                        Score: {candidate.scores?.[index]}/100
                      </Tag>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded">
                      <Text strong className="text-blue-800">AI Feedback: </Text>
                      <Text className="text-blue-700">{candidate.feedback?.[index]}</Text>
                    </div>
                  </div>
                </div>
              )
            })) || []
          }
          />
        </Card>
      </div>
    </Modal>
  );
};

export default CandidateDetail;