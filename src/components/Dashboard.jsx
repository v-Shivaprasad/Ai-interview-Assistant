import React, { useState } from 'react';
import { Table, Input, Button, Tag, Card, Typography, Space, Tooltip } from 'antd';
import { SearchOutlined, EyeOutlined, SortAscendingOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { setSearchTerm, setSorting } from '../redux/dashboardSlice';
import CandidateDetail from './CandidateDetail';

const { Title } = Typography;
const { Search } = Input;

const Dashboard = () => {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);
  
  const dispatch = useDispatch();
  const { candidates, searchTerm, sortBy, sortOrder } = useSelector(state => state.dashboard);

  const handleSearch = (value) => {
    dispatch(setSearchTerm(value));
  };

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.field && sorter.order) {
      dispatch(setSorting({
        sortBy: sorter.field,
        sortOrder: sorter.order === 'ascend' ? 'asc' : 'desc'
      }));
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'orange';
    return 'red';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'green';
      case 'In Progress': return 'blue';
      case 'Not Started': return 'gray';
      default: return 'gray';
    }
  };

  const filteredCandidates = candidates.filter(candidate => {
    const searchLower = searchTerm.toLowerCase();
    return (
      candidate.name.toLowerCase().includes(searchLower) ||
      candidate.email.toLowerCase().includes(searchLower)
    );
  });

  const sortedCandidates = [...filteredCandidates].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (text) => <span className="font-medium">{text}</span>
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: true
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: 'Skills',
      dataIndex: 'parsedResume',
      key: 'skills',
      render: (parsedResume) => {
        const skills = parsedResume?.skills || {};
        const top = Object.entries(skills)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        return top.length ? (
          <Space wrap>
            {top.map(([skill, score]) => (
              <Tag key={skill} color={score >= 80 ? 'green' : score >= 60 ? 'orange' : 'blue'}>
                {skill}: {score}
              </Tag>
            ))}
          </Space>
        ) : (
          <span className="text-gray-400">N/A</span>
        );
      }
    },
    {
      title: 'Score',
      dataIndex: 'finalScore',
      key: 'finalScore',
      sorter: true,
      render: (score) => (
        <Tag color={getScoreColor(score)} className="font-medium">
          {score}/100
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status || 'Completed'}
        </Tag>
      )
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: true,
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedCandidate(record);
                setDetailVisible(true);
              }}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <Card>
        <div className="mb-6">
          <Title level={2} className="m-0 mb-4">Interview Dashboard</Title>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex items-center gap-4">
              <Search
                placeholder="Search candidates..."
                onSearch={handleSearch}
                onChange={(e) => handleSearch(e.target.value)}
                style={{ width: 300 }}
                enterButton={<SearchOutlined />}
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">
                Total Candidates: <span className="font-medium">{candidates.length}</span>
              </span>
              <span className="text-gray-600">
                Avg Score: <span className="font-medium">
                  {candidates.length > 0 
                    ? Math.round(candidates.reduce((sum, c) => sum + (c.finalScore || 0), 0) / candidates.length)
                    : 0
                  }/100
                </span>
              </span>
            </div>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={sortedCandidates}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} candidates`
          }}
          onChange={handleTableChange}
          className="shadow-sm"
        />
      </Card>

      <CandidateDetail
        candidate={selectedCandidate}
        visible={detailVisible}
        onClose={() => {
          setDetailVisible(false);
          setSelectedCandidate(null);
        }}
      />
    </div>
  );
};

export default Dashboard;