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
    temperature: 0,
    humidity: 0,
    led_hum: false,
    led_temp: false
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
        temperature: parseFloat(result.Temperature) || 0,
        humidity: parseFloat(result.Humidity) || 0,
        led_hum: result.led_hum || false,
        led_temp: result.led_temp || false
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
              <h1 className="text-3xl font-light text-blue-500">🌐 Temperature Monitoring</h1>
            </div>
            

            {/* Données temps réel sur la même ligne */}
            <div className="flex items-center justify-around gap-16 mb-8">
              {/* Température */}
              <div className="text-center">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🌡</span>
                  <span className="text-lg text-gray-700">Température</span>
                </div>
                <div className="text-4xl font-light text-gray-800 mb-2">
                  {currentData.temperature.toFixed(1)}°C
                </div>
                <div className="text-sm text-gray-600">
                  LED: {currentData.led_temp ? '🟢 ON' : '🔴 OFF'}
                </div>
              </div>

              {/* Humidité */}
              <div className="text-center">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💧</span>
                  <span className="text-lg text-gray-700">Humidité</span>
                </div>
                <div className="text-4xl font-light text-gray-800 mb-2">
                  {currentData.humidity.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">
                  LED: {currentData.led_hum ? '🟢 ON' : '🔴 OFF'}
                </div>
              </div>
            </div>
          </div>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 text-orange-500">📈 Température</h2>
              <ResponsiveContainer width="99%" height={250}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="temperature" stroke="#fb923c" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 text-blue-600">📉 Humidité</h2>
              <ResponsiveContainer width="99%" height={250}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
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
  
  );
};

export default Sensortem;