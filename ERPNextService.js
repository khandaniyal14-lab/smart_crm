// ERPNextService.js
import axios from 'axios';

// Creates an axios instance to reuse the base URL and credentials
const api = axios.create({
  baseURL: 'https://smart-crm.m.erpnext.com/api/resource',
  auth: {
    username: '2e3aeac31fa3335',   // Replace with your actual API Key
    password: 'ecd7a48afdaef5c' // Replace with your actual API Secret
  }
});

// Function to fetch all leads from ERPNext
export const getLeads = () => api.get('/Leads');

// Function to submit a complaint to ERPNext
export const submitComplaint = (data) => api.post('/Complaint', data);
