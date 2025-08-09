import React, { useState, useEffect } from 'react';
import { Plus, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TableView from '../components/Common/TableView';
import StatsCard from '../components/Common/StatsCard';
import { getUserComplaints, Complaint, getCurrentUser } from '../services/api';

const CustomerDashboard: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    loadUserComplaints();
  }, []);

  const loadUserComplaints = async () => {
    try {
      if (user) {
        const complaintsData = await getUserComplaints(user.id);
        setComplaints(complaintsData);
      }
    } catch (error) {
      console.error('Error loading complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const complaintColumns = [
    { key: 'title', label: 'Title' },
    { 
      key: 'description', 
      label: 'Description',
      render: (value: string) => (
        <span className="max-w-xs truncate block">{value}</span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'Open' ? 'bg-red-100 text-red-800' :
          value === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {value}
        </span>
      )
    },
    { 
      key: 'created_at', 
      label: 'Submitted',
      render: (value: string) => new Date(value).toLocaleDateString()
    },
  ];

  const openComplaints = complaints.filter(complaint => complaint.status === 'Open').length;
  const resolvedComplaints = complaints.filter(complaint => complaint.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-sm p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome, {user?.name}!</h1>
        <p className="text-green-100">Manage your support requests and get help from our AI assistant.</p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => navigate('/submit-complaint')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            <Plus size={16} />
            <span>Submit New Complaint</span>
          </button>
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            <span>AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Total Complaints"
          value={complaints.length}
          icon={FileText}
        />
        <StatsCard
          title="Open Complaints"
          value={openComplaints}
          icon={AlertCircle}
        />
        <StatsCard
          title="Resolved"
          value={resolvedComplaints}
          icon={CheckCircle}
        />
      </div>

      {/* Complaints Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Complaints</h2>
        <TableView
          columns={complaintColumns}
          data={complaints}
          loading={loading}
          emptyMessage="No complaints submitted yet"
        />
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">Need Help?</h3>
        <p className="text-blue-700 mb-4">
          Our AI assistant is here to help you 24/7. You can also submit a complaint if you need specific assistance.
        </p>
        <button
          onClick={() => navigate('/chat')}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          Talk to AI Assistant →
        </button>
      </div>
    </div>
  );
};

export default CustomerDashboard;