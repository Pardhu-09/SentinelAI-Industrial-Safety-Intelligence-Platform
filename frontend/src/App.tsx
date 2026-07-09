import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Load Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CallScanner from './pages/CallScanner';
import DigitalArrest from './pages/DigitalArrest';
import MessageScanner from './pages/MessageScanner';
import ThreatIntel from './pages/ThreatIntel';
import SecurityAssistant from './pages/SecurityAssistant';
import CaseManagement from './pages/CaseManagement';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';

// Load Layout
import Layout from './components/dashboard/Layout';

// Protected Route Guard Wrapper
interface GuardProps {
  children: React.ReactElement;
  adminOnly?: boolean;
}

const ProtectedRoute: React.FC<GuardProps> = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Marketing / Auth (Public) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Secured Console Panel (Protected) */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/call-scanner" 
          element={
            <ProtectedRoute>
              <CallScanner />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/digital-arrest" 
          element={
            <ProtectedRoute>
              <DigitalArrest />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/message-scanner" 
          element={
            <ProtectedRoute>
              <MessageScanner />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/threat-center" 
          element={
            <ProtectedRoute>
              <ThreatIntel />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/assistant" 
          element={
            <ProtectedRoute>
              <SecurityAssistant />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/cases" 
          element={
            <ProtectedRoute>
              <CaseManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
