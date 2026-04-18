import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireUser = false }) => {
  const { user, isGuest, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        color: 'white',
        background: 'var(--bg-dark)'
      }}>
        Channeling mana...
      </div>
    );
  }

  // If requireUser is true, only authenticated users (not guests) are allowed
  if (requireUser) {
    if (!user) {
      return <Navigate to="/signup" replace />;
    }
  } else {
    // If not requiring user, then either a real user or a guest is allowed
    if (!user && !isGuest) {
      return <Navigate to="/signup" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
