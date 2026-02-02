import React from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Dashboard/Sidebar';
import TopBar from '../components/Dashboard/TopBar';
import DashboardContent from '../components/Dashboard/DashboardContent';

/**
 * Dashboard Admin
 * Même interface que le dashboard utilisateur mais avec accès admin
 */
const AdminDashboard = ({ darkMode, toggleDarkMode }) => {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <div className="flex-1 overflow-y-auto p-3">
          {/* Badge Admin */}
          <div className="mb-4 bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2 rounded-lg">
            <p className="font-semibold">👑 Mode Administrateur</p>
            <p className="text-sm">Connecté en tant que : {user?.name} ({user?.email})</p>
          </div>
          <DashboardContent darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

