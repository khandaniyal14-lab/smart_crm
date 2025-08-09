import axios from 'axios';

// API Configuration
const ERPNEXT_BASE_URL = import.meta.env.VITE_ERPNEXT_URL || 'https://your-erpnext-instance.com';
const FASTAPI_BASE_URL = import.meta.env.VITE_FASTAPI_URL || 'https://your-fastapi-instance.com';

// Create axios instances
const erpnextApi = axios.create({
  baseURL: ERPNEXT_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const fastApi = axios.create({
  baseURL: FASTAPI_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to ERPNext requests
erpnextApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('session_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface User {
  id: string;
  email: string;
  role: 'company' | 'employee' | 'customer';
  name: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  source: string;
  assigned_to: string;
  status: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  customer_id: string;
  status: string;
  created_at: string;
}

// Authentication
export const login = async (email: string, password: string): Promise<User> => {
  try {
    const response = await fastApi.post('/api/login', { email, password });
    // FastAPI returns user info and session token
    const { user, session_token } = response.data;

    // Save session info locally
    localStorage.setItem('session_token', session_token);
    localStorage.setItem('user_data', JSON.stringify(user));

    return user;
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Login failed. Please check your credentials.');
  }
};

export const logout = () => {
  localStorage.removeItem('session_token');
  localStorage.removeItem('user_data');
};

export const getCurrentUser = (): User | null => {
  const userData = localStorage.getItem('user_data');
  return userData ? JSON.parse(userData) : null;
};

// Leads API
export const getLeads = async (): Promise<Lead[]> => {
  const response = await erpnextApi.get('/api/resource/Lead');
  return response.data.data;
};

export const createLead = async (lead: Omit<Lead, 'id'>): Promise<Lead> => {
  const response = await erpnextApi.post('/api/resource/Lead', lead);
  return response.data.data;
};

export const getAssignedLeads = async (userId: string): Promise<Lead[]> => {
  const response = await erpnextApi.get(`/api/resource/Lead?filters=[["assigned_to","=","${userId}"]]`);
  return response.data.data;
};

// Complaints API
export const getComplaints = async (): Promise<Complaint[]> => {
  const response = await erpnextApi.get('/api/resource/Issue');
  return response.data.data;
};

export const createComplaint = async (complaint: Omit<Complaint, 'id' | 'created_at'>): Promise<Complaint> => {
  const response = await erpnextApi.post('/api/resource/Issue', complaint);
  return response.data.data;
};

export const getUserComplaints = async (userId: string): Promise<Complaint[]> => {
  const response = await erpnextApi.get(`/api/resource/Issue?filters=[["customer","=","${userId}"]]`);
  return response.data.data;
};

// FastAPI Endpoints
export const triggerFollowUp = async (): Promise<{ message: string }> => {
  const response = await fastApi.post('/followup');
  return response.data;
};

export const sendChatMessage = async (message: string): Promise<{ reply: string }> => {
  const response = await fastApi.post('/chat', { message });
  return response.data;
};