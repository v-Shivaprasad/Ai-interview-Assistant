import React, { useState } from 'react';
import { Upload, Button, Form, Input, message, Card, Spin } from 'antd';
import { InboxOutlined, UserOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { setCandidateInfo, setResumeFile, setResumeText, setParsedResume } from '../redux/candidateSlice';
import { startNewInterview } from '../redux/interviewSlice';
import { extractResumeInfo, extract } from '../utils/resumeParser';

const { Dragger } = Upload;

const ResumeUpload = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [resumeParsed, setResumeParsed] = useState(false);
  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const dispatch = useDispatch();

  const handleFileUpload = async (file) => {
    if (file.type !== 'application/pdf') {
      message.error('Please upload a PDF file only.');
      return false;
    }

    setLoading(true);
    try {
      // Extract full text from backend
      const fullText = await extract(file);
      if (fullText) {
        dispatch(setResumeText(fullText));
      } else {
        dispatch(setResumeText(''));
      }

      // Optionally extract structured info (stubbed/demo)
      const info = await extractResumeInfo(file);
      setPersonalInfo(info);

      // Save parsed resume (skills, projects) for dashboard/detail
      dispatch(setParsedResume({ skills: info.skills || {}, projects: info.projects || [] }));

      dispatch(setResumeFile({ name: file.name, size: file.size, type: file.type }));
      dispatch(setCandidateInfo({
        name: info.name,
        email: info.email,
        phone: info.phone
      }));

      form.setFieldsValue({
        name: info.name,
        email: info.email,
        phone: info.phone
      });

      setResumeParsed(true);
      message.success('Resume uploaded and parsed successfully!');
    } catch (error) {
      message.error('Failed to parse resume. Please try again.');
      console.error('Resume parsing error:', error);
    } finally {
      setLoading(false);
    }

    return false;
  };

  const handleSubmit = (values) => {
    dispatch(setCandidateInfo(values));
    dispatch(startNewInterview());  // 🚀 start interview here
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card title="Upload Your Resume" className="mb-6">
        {!resumeParsed ? (
          <Dragger
            name="resume"
            multiple={false}
            accept=".pdf"
            beforeUpload={handleFileUpload}
            showUploadList={false}
            className="mb-4"
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">
              Click or drag resume to this area to upload
            </p>
            <p className="ant-upload-hint">
              PDF format only. We'll extract your contact information automatically.
            </p>
          </Dragger>
        ) : (
          <div className="text-center p-4 bg-green-50 rounded">
            <InboxOutlined style={{ fontSize: 48, color: 'green' }} />
            <p className="mt-2 text-green-700 font-semibold">
              Resume uploaded successfully!
            </p>
            <p className="text-green-600 text-sm">
              Confirm your information below to start the interview.
            </p>
          </div>
        )}

        {loading && (
          <div className="text-center mt-4">
            <Spin size="large" />
            <p className="mt-2">Parsing your resume...</p>
          </div>
        )}
      </Card>

      {resumeParsed && (
        <Card title="Confirm Your Information">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={personalInfo}
          >
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please enter your name' }]}
            >
              <Input prefix={<UserOutlined />} disabled={!!personalInfo.name} />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Enter a valid email' }
              ]}
            >
              <Input prefix={<MailOutlined />} disabled={!!personalInfo.email} />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[{ required: true, message: 'Please enter your phone number' }]}
            >
              <Input prefix={<PhoneOutlined />} disabled={!!personalInfo.phone} />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large">
                Start Interview
              </Button>
            </Form.Item>
          </Form>
        </Card>
      )}
    </div>
  );
};

export default ResumeUpload;
