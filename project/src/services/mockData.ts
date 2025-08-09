// Mock data service for demo purposes
export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'new' | 'contacted' | 'qualified' | 'closed';
  source: string;
  assignedTo: string;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  value: number;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  customer: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'assigned' | 'in_progress' | 'resolved';
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  name: string;
  size: string;
  type: string;
  status: 'uploaded' | 'processing' | 'processed' | 'failed';
  uploadedAt: string;
  processedAt?: string;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  message: string;
  timestamp: string;
}

export interface DashboardStats {
  totalLeads: number;
  activeComplaints: number;
  documents: number;
  aiInteractions: number;
  leadsGrowth: number;
  complaintsChange: number;
  documentsToday: number;
  aiSatisfaction: number;
}

// Mock data
export const mockLeads: Lead[] = [
  {
    id: 'L-001',
    name: 'Alex Thompson',
    company: 'Enterprise Software Solutions',
    email: 'alex@enterprise.com',
    phone: '+1-555-0101',
    status: 'new',
    source: 'Website',
    assignedTo: 'Sarah Mitchell',
    createdAt: '2024-01-15T10:30:00Z',
    priority: 'high',
    value: 50000
  },
  {
    id: 'L-002',
    name: 'Maria Garcia',
    company: 'Digital Marketing Pro',
    email: 'maria@digitalmarketing.com',
    phone: '+1-555-0102',
    status: 'contacted',
    source: 'LinkedIn',
    assignedTo: 'John Smith',
    createdAt: '2024-01-14T14:20:00Z',
    priority: 'medium',
    value: 25000
  },
  {
    id: 'L-003',
    name: 'David Lee',
    company: 'Healthcare Tech Inc',
    email: 'david@healthtech.com',
    phone: '+1-555-0103',
    status: 'qualified',
    source: 'Referral',
    assignedTo: 'Lisa Chen',
    createdAt: '2024-01-13T09:15:00Z',
    priority: 'high',
    value: 75000
  },
  {
    id: 'L-004',
    name: 'Emma Wilson',
    company: 'Financial Services Corp',
    email: 'emma@finservices.com',
    phone: '+1-555-0104',
    status: 'closed',
    source: 'Cold Call',
    assignedTo: 'Mike Johnson',
    createdAt: '2024-01-12T16:45:00Z',
    priority: 'medium',
    value: 100000
  }
];

export const mockComplaints: Complaint[] = [
  {
    id: 'C-001',
    title: 'Login Issues with Mobile App',
    description: 'Users are experiencing difficulties logging into the mobile application. The issue seems to be related to two-factor authentication.',
    customer: 'John Doe',
    priority: 'high',
    status: 'in_progress',
    assignee: 'Sarah M.',
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-01-15T14:20:00Z'
  },
  {
    id: 'C-002',
    title: 'Payment Processing Delay',
    description: 'Customer reports that payment processing is taking longer than usual, causing delays in service activation.',
    customer: 'Jane Smith',
    priority: 'critical',
    status: 'open',
    assignee: 'Mike J.',
    createdAt: '2024-01-14T11:15:00Z',
    updatedAt: '2024-01-14T11:15:00Z'
  },
  {
    id: 'C-003',
    title: 'Feature Request: Dark Mode',
    description: 'Multiple users have requested a dark mode option for better user experience during night time usage.',
    customer: 'Alex Brown',
    priority: 'low',
    status: 'assigned',
    assignee: 'Lisa C.',
    createdAt: '2024-01-13T15:45:00Z',
    updatedAt: '2024-01-14T09:30:00Z'
  }
];

export const mockDocuments: Document[] = [
  {
    id: 'D-001',
    name: 'Customer_Manual_v2.pdf',
    size: '2.4 MB',
    type: 'PDF',
    status: 'processed',
    uploadedAt: '2024-01-15T10:30:00Z',
    processedAt: '2024-01-15T10:35:00Z'
  },
  {
    id: 'D-002',
    name: 'Product_Specifications.docx',
    size: '1.8 MB',
    type: 'DOCX',
    status: 'processing',
    uploadedAt: '2024-01-15T09:15:00Z'
  },
  {
    id: 'D-003',
    name: 'API_Documentation.md',
    size: '456 KB',
    type: 'Markdown',
    status: 'processed',
    uploadedAt: '2024-01-14T16:22:00Z',
    processedAt: '2024-01-14T16:25:00Z'
  }
];

export const mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    type: 'bot',
    message: 'Hello! I\'m your Smart CRM assistant. How can I help you today?',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    type: 'user',
    message: 'I need help with my recent complaint about login issues',
    timestamp: '2024-01-15T10:31:00Z'
  },
  {
    id: '3',
    type: 'bot',
    message: 'I found your complaint #C-001 about login issues with the mobile app. It\'s currently in progress and assigned to Sarah M. The estimated resolution time is 2 business days. Would you like more details about the current status?',
    timestamp: '2024-01-15T10:31:30Z'
  }
];

export const mockDashboardStats: DashboardStats = {
  totalLeads: 1247,
  activeComplaints: 23,
  documents: 456,
  aiInteractions: 89,
  leadsGrowth: 12,
  complaintsChange: -5,
  documentsToday: 12,
  aiSatisfaction: 96
};

// Mock API functions
export const mockAPI = {
  // Authentication
  login: async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, token: 'mock-token-123' };
  },

  // Dashboard
  getDashboardStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockDashboardStats;
  },

  // Leads
  getLeads: async () => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return mockLeads;
  },

  createLead: async (leadData: Partial<Lead>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newLead: Lead = {
      id: `L-${String(mockLeads.length + 1).padStart(3, '0')}`,
      name: leadData.name || '',
      company: leadData.company || '',
      email: leadData.email || '',
      phone: leadData.phone || '',
      status: 'new',
      source: leadData.source || 'Manual',
      assignedTo: leadData.assignedTo || 'Unassigned',
      createdAt: new Date().toISOString(),
      priority: leadData.priority || 'medium',
      value: leadData.value || 0
    };
    mockLeads.push(newLead);
    return newLead;
  },

  // Complaints
  getComplaints: async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return mockComplaints;
  },

  createComplaint: async (complaintData: Partial<Complaint>) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newComplaint: Complaint = {
      id: `C-${String(mockComplaints.length + 1).padStart(3, '0')}`,
      title: complaintData.title || '',
      description: complaintData.description || '',
      customer: complaintData.customer || '',
      priority: complaintData.priority || 'medium',
      status: 'open',
      assignee: 'Unassigned',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockComplaints.push(newComplaint);
    return newComplaint;
  },

  // Documents
  getDocuments: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockDocuments;
  },

  uploadDocument: async (file: File) => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const newDoc: Document = {
      id: `D-${String(mockDocuments.length + 1).padStart(3, '0')}`,
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      type: file.type.split('/')[1].toUpperCase(),
      status: 'processing',
      uploadedAt: new Date().toISOString()
    };
    mockDocuments.push(newDoc);
    return newDoc;
  },

  // Chatbot
  sendChatMessage: async (message: string) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simple mock responses based on keywords
    let response = "I understand your question. Let me help you with that.";
    
    if (message.toLowerCase().includes('complaint')) {
      response = "I can help you with complaints. You currently have 1 active complaint (#C-001) about login issues. Would you like me to check its status or create a new complaint?";
    } else if (message.toLowerCase().includes('lead')) {
      response = "I found 4 leads in your system. 1 new lead needs attention, 1 has been contacted, 1 is qualified, and 1 is closed. Would you like details on any specific lead?";
    } else if (message.toLowerCase().includes('document') || message.toLowerCase().includes('file')) {
      response = "You have 3 documents in the system. 2 are fully processed and ready for RAG queries, 1 is currently being processed. Would you like me to search through your documents?";
    } else if (message.toLowerCase().includes('status')) {
      response = "Here's your current status: 4 leads (1 new), 3 complaints (1 high priority), 3 documents (1 processing), and 89 AI interactions with 96% satisfaction rate.";
    }
    
    return {
      id: String(Date.now()),
      type: 'bot' as const,
      message: response,
      timestamp: new Date().toISOString()
    };
  }
};