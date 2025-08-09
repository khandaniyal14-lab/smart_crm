import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Navbar from './components/Layout/Navbar';
import Login from './pages/Login';
import CompanyDashboard from './pages/CompanyDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import CreateLead from './pages/CreateLead';
import SubmitComplaint from './pages/SubmitComplaint';
import ChatPage from './pages/ChatPage';
import { getCurrentUser, logout, User } from './services/api';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const getDashboardComponent = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'company':
        return <CompanyDashboard />;
      case 'employee':
        return <EmployeeDashboard />;
      case 'customer':
        return <CustomerDashboard />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  const getPageTitle = (pathname: string) => {
    switch (pathname) {
      case '/dashboard':
        return `${user?.role === 'company' ? 'Admin' : user?.role === 'employee' ? 'Employee' : 'Customer'} Dashboard`;
      case '/create-lead':
        return 'Create Lead';
      case '/submit-complaint':
        return 'Submit Complaint';
      case '/chat':
        return 'AI Assistant';
      default:
        return 'Smart CRM';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex h-screen bg-gray-100">
        <Sidebar
          user={user}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
        />
        
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
          <Navbar
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            title={getPageTitle(window.location.pathname)}
          />
          
          <main className="flex-1 overflow-auto">
            <div className="p-6">
              <Routes>
                <Route path="/dashboard" element={getDashboardComponent()} />
                <Route path="/create-lead" element={user.role === 'employee' ? <CreateLead /> : <Navigate to="/dashboard" />} />
                <Route path="/submit-complaint" element={user.role === 'customer' ? <SubmitComplaint /> : <Navigate to="/dashboard" />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;