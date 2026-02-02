// SensorDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const DashboardContent = ({ darkMode, toggleDarkMode }) => {
  const [data, setData] = useState([]);
  const [currentData, setCurrentData] = useState({
    temperature: 0,
    humidity: 0,
    pression: 0,
    valeur_brute: 0,
  });
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // État pour contrôler la visibilité des courbes
  const [visibleSensors, setVisibleSensors] = useState({
    temperature: true,
    humidity: true,
    pression: true,
    valeur_brute: true,
  });

  const API_URL = 'https://stage-c290d-default-rtdb.firebaseio.com/';

  // Configuration des capteurs avec couleurs et icônes
  const sensorConfig = {
    temperature: {
      name: 'Température',
      color: '#fb923c',
      icon: '🌡️',
      unit: '°C'
    },
    humidity: {
      name: 'Humidité',
      color: '#3b82f6',
      icon: '💧',
      unit: '%'
    },
    pression: {
      name: 'Pression',
      color: '#10b981',
      icon: '📊',
      unit: 'hPa'
    },
    valeur_brute: {
      name: 'Niveau de l\'eau',
      color: '#8b5cf6',
      icon: '💦',
      unit: ''
    }
  };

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
        pression: parseFloat(result.pression) || 0,
        valeur_brute: parseFloat(result.valeur_brute) || 0,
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

  // Fonction pour basculer la visibilité d'un capteur
  const toggleSensorVisibility = (sensorKey) => {
    setVisibleSensors(prev => ({
      ...prev,
      [sensorKey]: !prev[sensorKey]
    }));
  };

  // Tooltip personnalisé pour afficher toutes les valeurs
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{`Temps: ${label}`}</p>
          {payload.map((entry, index) => (
             <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${sensorConfig[entry.dataKey]?.name}: ${entry.value}${sensorConfig[entry.dataKey]?.unit}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin w-12 h-12 rounded-full border-t-3 border-blue-500"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-l font-light text-blue-500">🌐 IoT Monitoring</h1>
      </div>

      {/* Cartes de valeurs actuelles */}
      <div className="grid grid-cols-4 lg:grid-cols-4 gap-3 mb-4">
        {Object.entries(sensorConfig).map(([key, config]) => (
          <div key={key} className="bg-white rounded-lg shadow-md p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl">{config.icon}</span>
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: visibleSensors[key] ? config.color : '#d1d5db' }}
              ></div>
            </div>
            <h3 className="text-xs font-medium text-gray-600 mb-1">{config.name}</h3>
            <p className="text-lg font-bold" style={{ color: config.color }}>
              {currentData[key]}{config.unit}
            </p>
          </div>
        ))}
      </div>

      {/* Boutons de contrôle des capteurs */}
      <div className="mb-4 flex items-center space-x-4">
        <div className="flex flex-wrap gap-">
          {Object.entries(sensorConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => toggleSensorVisibility(key)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 text-sm ${
                visibleSensors[key]
                  ? 'bg-white border-2 shadow-md text-gray-800'
                  : 'bg-gray-200 border-2 border-gray-300 text-gray-500'
              }`}
              style={{
                borderColor: visibleSensors[key] ? config.color : '#d1d5db'
              }}
            >
              <span>{config.icon}</span>
              <span>{config.name}</span>
              
            </button>
          ))}
        </div>
      </div>

      {/* Graphique unifié */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <h2 className="text-lg font-semibold mb-3 text-gray-700">📈 Monitoring des Capteurs</h2>
        <ResponsiveContainer width= "99%" height={350}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 11 }}
              stroke="#6b7280"
            />
            <YAxis 
              tick={{ fontSize: 11 }}
              stroke="#6b7280"
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Lignes pour chaque capteur */}
            {Object.entries(sensorConfig).map(([key, config]) => (
              visibleSensors[key] && (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={config.color}
                  strokeWidth={2}
                  dot={{ r: 2, fill: config.color }}
                  activeDot={{ r: 4, fill: config.color }}
                  connectNulls={false}
                />
              )
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-red-500">⚠️</span>
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardContent;