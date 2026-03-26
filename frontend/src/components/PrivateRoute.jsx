// frontend/src/components/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ClipLoader } from 'react-spinners';

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader size={50} color="#4caf50" />
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
}

export default PrivateRoute; 