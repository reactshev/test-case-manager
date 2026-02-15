import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import RepositoryPage from './pages/RepositoryPage';
import TestRunsPage from './pages/TestRunsPage';
import './styles.css';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh' 
      }}>
        <div className="animate-spin" style={{ 
          width: '48px', 
          height: '48px', 
          border: '4px solid var(--color-border)', 
          borderTopColor: 'var(--color-primary)', 
          borderRadius: '50%' 
        }}></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/projects" 
            element={
              <PrivateRoute>
                <ProjectsPage />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/repository" 
            element={
              <PrivateRoute>
                <RepositoryPage />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/test-runs" 
            element={
              <PrivateRoute>
                <TestRunsPage />
              </PrivateRoute>
            } 
          />
          <Route path="/" element={<Navigate to="/projects" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
