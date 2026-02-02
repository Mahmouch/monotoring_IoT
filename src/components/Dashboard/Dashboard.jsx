import React from "react";
import Sidebar from "./Sidebar.jsx";
import TopBar from "./TopBar.jsx";
import DashboardContent from "./DashboardContent.jsx";

const Dashboard = ({ darkMode, toggleDarkMode }) => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <div className="flex-1 overflow-y-auto p-3">
          <DashboardContent darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;