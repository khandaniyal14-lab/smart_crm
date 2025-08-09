import React, { useState, useEffect } from 'react';
import { Users, FileText, TrendingUp, AlertCircle, Zap } from 'lucide-react';
import TableView from '../components/Common/TableView';
import StatsCard from '../components/Common/StatsCard';
import Chatbot from '../components/Common/Chatbot';
import { getLeads, getComplaints, triggerFollowUp, Lead, Complaint } from '../services/api';

const CompanyDashboard: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpMessage, setFollowUpMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [leadsData, complaintsData] = await Promise.all([
        getLeads(),
        getComplaints(),
      ]);
      setLeads(leadsData);
      setComplaints(complaintsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async () => {
    setFollowUpLoading(true);
    try {
      const response = await triggerFollowUp();
      setFollowUpMessage(response.message);
      setTimeout(() => setFollowUpMessage(''), 5000);
    } catch (error) {
      setFollowUpMessage('Error triggering follow-up');
      setTimeout(() => setFollowUpMessage(''), 5000);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const leadColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source' },
    { key: 'assigned_to', label: 'Assigned To' },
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
  ];

  const complaintColumns = [
    { key: 'title', label: 'Title' },
    { 
      key: 'description', 
      label: 'Description',
      render: (value: string) => (
        <span className="max-w-xs truncate block">{value}</span>
      )
    },
    { key: 'customer_id', label: 'Customer ID' },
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
  ];

  const openLeads = leads.filter(lead => lead.status === 'Open').length;
  const openComplaints = complaints.filter(complaint => complaint.status === 'Open').length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Leads"
          value={leads.length}
          icon={Users}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Open Leads"
          value={openLeads}
          icon={TrendingUp}
        />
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
      </div>

      {/* AI Follow-up Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">AI Follow-up Agent</h2>
          <button
            onClick={handleFollowUp}
            disabled={followUpLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
          >
            <Zap size={16} />
            <span>{followUpLoading ? 'Processing...' : 'Trigger Follow-up'}</span>
          </button>
        </div>
        {followUpMessage && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-700 text-sm">{followUpMessage}</p>
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Leads</h2>
        <TableView
          columns={leadColumns}
          data={leads}
          loading={loading}
          emptyMessage="No leads found"
        />
      </div>

      {/* Complaints Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Complaints</h2>
        <TableView
          columns={complaintColumns}
          data={complaints}
          loading={loading}
          emptyMessage="No complaints found"
        />
      </div>

      {/* Chatbot */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Assistant</h2>
        <Chatbot />
      </div>
    </div>
  );
};

export default CompanyDashboard;