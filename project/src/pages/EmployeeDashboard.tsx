import React, { useState, useEffect } from 'react';
import { Plus, Users, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TableView from '../components/Common/TableView';
import StatsCard from '../components/Common/StatsCard';
import { getAssignedLeads, Lead, getCurrentUser } from '../services/api';

const EmployeeDashboard: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    loadAssignedLeads();
  }, []);

  const loadAssignedLeads = async () => {
    try {
      if (user) {
        const leadsData = await getAssignedLeads(user.id);
        setLeads(leadsData);
      }
    } catch (error) {
      console.error('Error loading assigned leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const leadColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source' },
    { 
      key: 'status', 
      label: 'Status',
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'Open' ? 'bg-green-100 text-green-800' :
          value === 'Working' ? 'bg-yellow-100 text-yellow-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {value}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value: any, row: Lead) => (
        <button
          onClick={() => navigate(`/lead/${row.id}`)}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
        >
          View Details
        </button>
      )
    },
  ];

  const openLeads = leads.filter(lead => lead.status === 'Open').length;
  const workingLeads = leads.filter(lead => lead.status === 'Working').length;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-sm p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-blue-100">Here's an overview of your assigned leads and tasks.</p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => navigate('/create-lead')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <Plus size={16} />
            <span>Create New Lead</span>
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
          title="Total Assigned Leads"
          value={leads.length}
          icon={Users}
        />
        <StatsCard
          title="Open Leads"
          value={openLeads}
          icon={CheckCircle}
        />
        <StatsCard
          title="In Progress"
          value={workingLeads}
          icon={Clock}
        />
      </div>

      {/* Assigned Leads Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Assigned Leads</h2>
        <TableView
          columns={leadColumns}
          data={leads}
          loading={loading}
          emptyMessage="No leads assigned to you yet"
        />
      </div>
    </div>
  );
};

export default EmployeeDashboard;