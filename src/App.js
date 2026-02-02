import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard/Dashboard";
import History from "./components/History/History";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material"; 

import "./index.css";
import SensorDashboard from "./components/Dashboard/Sensortem";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <Routes>
     
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/Sensortem" element={<PrivateRoute><Sensortem /></PrivateRoute>} />
          <Route path="/SensorGaz" element={<PrivateRoute><SensorGas /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App; 