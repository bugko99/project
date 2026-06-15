import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import HeaderBar from './HeaderBar';
import { cn } from '../lib/utils';

export default function Layout({ children, noPadding = false }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        user={user} 
      />

      {/* Main Content Area */}
      <div className={cn(
        "transition-all duration-300",
        collapsed ? "lg:ml-20" : "lg:ml-64"
      )}>
        {/* Header Bar */}
        <HeaderBar 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          collapsed={collapsed}
        />

        {/* Page Content */}
        <main className="pt-16 min-h-screen">
          {noPadding ? (
            children
          ) : (
            <div className="px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
