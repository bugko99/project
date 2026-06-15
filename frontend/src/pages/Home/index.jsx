import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import GuestHome from '../GuestHome';

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role === 'Guest') {
    return <GuestHome />;
  }

  if (user.role === 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (user.role === 'Researcher') {
    return <Navigate to="/researcher" replace />;
  }

  if (user.role === 'Expert') {
    return <Navigate to="/expert" replace />;
  }

  return <GuestHome />;
}
