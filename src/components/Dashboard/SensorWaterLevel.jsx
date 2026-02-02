// SensorDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Sensortem = ({ darkMode, toggleDarkMode }) => {
  const [data, setData] = useState([]);
  const [currentData, setCurrentData] = useState({
   valeu_brute : 0
  });
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = 'https://stage-c290d-default-rtdb.firebaseio.com/';

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}.json`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des données');
      const result = await response.json();

      const newDataPoint = {
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        timestamp: Date.now(),
        valeur: parseFloat(result.valeur_brute) || 0
       
      };

      setCurrentData(newDataPoint);
      setData(prev => [...prev.slice(-29), newDataPoint]);
      setIsConnected(true);
      setError(null);
      setIsLoading(false);
    } catch (err) {
      setError(err.message);
      setIsConnected(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50 items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin w-12 h-12 rounded-full border-t-3 border-blue-500"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        
        <div className="flex-1 overflow-y-auto p-6">
          {/* Header avec image Arduino */}
          <div className="mb-8">
            <div className="flex items-center justify-betwenn mb-6">
              <h1 className="text-3xl font-light text-blue-500">🌐 Niveau d'Eau Monitoring</h1>
            </div>
          
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 text-orange-500">📈 Niveau D'Eau</h2>
              <ResponsiveContainer width="99%" height={250}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="valeur" stroke="#fb923c" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

          </section>


      
          {/* Message d'erreur */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <span className="text-red-500">⚠️</span>
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
          
        </div>
  
  );
};

export default Sensortem;