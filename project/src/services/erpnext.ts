// ERPNext API Service
import axios, { AxiosInstance } from 'axios';

interface ERPNextConfig {
  baseURL: string;
  siteName: string;
}

class ERPNextService {
  private api: AxiosInstance;
  private config: ERPNextConfig;

  constructor(config: ERPNextConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: `${config.baseURL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    // Add request interceptor for authentication
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('erpnext_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('erpnext_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async login(username: string, password: string) {
    try {
      const response = await this.api.post('/method/login', {
        usr: username,
        pwd: password,
      });
      
      if (response.data.message) {
        localStorage.setItem('erpnext_token', response.data.message);
        return { success: true, user: response.data };
      }
      return { success: false, error: 'Invalid credentials' };
    } catch (error) {
      return { success: false, error: 'Login failed' };
    }
  }

  async logout() {
    try {
      await this.api.post('/method/logout');
      localStorage.removeItem('erpnext_token');
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }

  // Lead Management
  async getLeads(filters?: any) {
    try {
      const response = await this.api.get('/resource/Lead', {
        params: {
          fields: JSON.stringify(['name', 'lead_name', 'company_name', 'status', 'source', 'creation']),
          filters: filters ? JSON.stringify(filters) : undefined,
        },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching leads:', error);
      return [];
    }
  }

  async createLead(leadData: any) {
    try {
      const response = await this.api.post('/resource/Lead', leadData);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: 'Failed to create lead' };
    }
  }

  async updateLead(leadName: string, updateData: any) {
    try {
      const response = await this.api.put(`/resource/Lead/${leadName}`, updateData);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: 'Failed to update lead' };
    }
  }

  // Complaint Management (Custom Doctype)
  async getComplaints(filters?: any) {
    try {
      const response = await this.api.get('/resource/Complaint', {
        params: {
          fields: JSON.stringify(['name', 'title', 'description', 'priority', 'status', 'customer', 'creation']),
          filters: filters ? JSON.stringify(filters) : undefined,
        },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return [];
    }
  }

  async createComplaint(complaintData: any) {
    try {
      const response = await this.api.post('/resource/Complaint', complaintData);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, error: 'Failed to create complaint' };
    }
  }

  // File Upload
  async uploadFile(file: File, doctype?: string, docname?: string) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (doctype) formData.append('doctype', doctype);
      if (docname) formData.append('docname', docname);

      const response = await this.api.post('/method/upload_file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data.message };
    } catch (error) {
      return { success: false, error: 'File upload failed' };
    }
  }

  // Custom Smart CRM APIs (from your custom app)
  async chatbotQuery(message: string) {
    try {
      const response = await this.api.post('/method/smart_crm.rest_api.api.chatbot_query', {
        message,
      });
      return response.data.message;
    } catch (error) {
      console.error('Chatbot query failed:', error);
      return 'Sorry, I encountered an error. Please try again.';
    }
  }

  async getAIAgentStatus() {
    try {
      const response = await this.api.get('/method/smart_crm.rest_api.api.get_ai_agent_status');
      return response.data.message;
    } catch (error) {
      console.error('Failed to get AI agent status:', error);
      return null;
    }
  }

  async getDashboardStats() {
    try {
      const response = await this.api.get('/method/smart_crm.rest_api.api.get_dashboard_stats');
      return response.data.message;
    } catch (error) {
      console.error('Failed to get dashboard stats:', error);
      return null;
    }
  }

  // Generic method for custom API calls
  async callMethod(method: string, args?: any) {
    try {
      const response = await this.api.post(`/method/${method}`, args);
      return { success: true, data: response.data.message };
    } catch (error) {
      return { success: false, error: 'API call failed' };
    }
  }
}

// Initialize ERPNext service
const erpnextConfig: ERPNextConfig = {
  baseURL: import.meta.env.VITE_ERPNEXT_URL || 'http://localhost:8000',
  siteName: import.meta.env.VITE_ERPNEXT_SITE || 'crm.site',
};

export const erpnext = new ERPNextService(erpnextConfig);
export default erpnext;