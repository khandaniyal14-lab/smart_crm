import { useState, useEffect } from 'react';
import erpnext from '../services/erpnext';

// Custom hook for ERPNext data fetching
export const useERPNextData = <T>(
  fetchFunction: () => Promise<T>,
  dependencies: any[] = []
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchFunction();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error, refetch: () => fetchData() };
};

// Hook for leads
export const useLeads = (filters?: any) => {
  return useERPNextData(() => erpnext.getLeads(filters), [filters]);
};

// Hook for complaints
export const useComplaints = (filters?: any) => {
  return useERPNextData(() => erpnext.getComplaints(filters), [filters]);
};

// Hook for dashboard stats
export const useDashboardStats = () => {
  return useERPNextData(() => erpnext.getDashboardStats(), []);
};

// Hook for authentication
export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('erpnext_token');
    if (token) {
      setIsAuthenticated(true);
      // You might want to validate the token here
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const result = await erpnext.login(username, password);
    if (result.success) {
      setIsAuthenticated(true);
      setUser(result.user);
    }
    return result;
  };

  const logout = async () => {
    const result = await erpnext.logout();
    setIsAuthenticated(false);
    setUser(null);
    return result;
  };

  return { isAuthenticated, user, loading, login, logout };
};