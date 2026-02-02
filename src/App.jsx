import React, { useMemo, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard/Dashboard.jsx";
import History from "./components/History/History.jsx";
import "./index.css";
import SensorDashboard from "./components/Dashboard/Sensortem.jsx";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import SensorWaterLevel from "./components/Dashboard/SensorWaterLevel.jsx";
import SensorGas from "./components/Dashboard/SensorGas.jsx";
import SensorCamera from "./components/Dashboard/SensorCamera.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = useMemo(() => createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      background: {
        default: darkMode ? '#18191A' : '#f4f5f7',
        paper: darkMode ? '#23272f' : '#fff',
      },
    },
  }), [darkMode]);

  // On passe darkMode et toggleDarkMode au Dashboard
  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <Routes>
          {/* Routes publiques */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Routes protégées - User */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />
          <Route
            path="/Sensortem"
            element={
              <PrivateRoute>
                <SensorDashboard darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />
          <Route
            path="/SensorWaterLevel"
            element={
              <PrivateRoute>
                <SensorWaterLevel darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />
          <Route
            path="/SensorGas"
            element={
              <PrivateRoute>
                <SensorGas darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />
          <Route
            path="/SensorCamera"
            element={
              <PrivateRoute>
                <SensorCamera darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />
          <Route
            path="/history"
            element={
              <PrivateRoute>
                <History darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />

          {/* Routes protégées - Admin */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminDashboard darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
              </PrivateRoute>
            }
          />

            {/* Route par défaut */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App; 