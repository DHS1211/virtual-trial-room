import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import TopNavbar from '../components/TopNavbar';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, loading } = useAuth();

  console.log('DashboardLayout render:', { user, loading });

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 bg-[#0B1220]">
      <div className="w-12 h-12 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[#9CA3AF] font-bold uppercase tracking-widest text-xs">Loading Virtual trial-room...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-page-bg text-text-main flex transition-colors duration-200">
      {/* Sidebar - Fixed on desktop, overlay on mobile */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64 transition-all duration-300">
        <TopNavbar toggleSidebar={toggleSidebar} />
        
        <main className="flex-1 p-8 overflow-x-hidden overflow-y-auto max-w-[1600px] mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
