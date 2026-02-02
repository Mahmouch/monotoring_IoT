import React, { useState, useEffect } from 'react';
// Importer la config Firebase si besoin
// import { db } from '../back/firebase';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const SensorCamera = ({ darkMode, toggleDarkMode }) => {
  const [imageUrl, setImageUrl] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Remplacer par l'URL ou la méthode d'accès à la caméra dans Firebase
  const API_URL = 'https://stage-c290d-default-rtdb.firebaseio.com/camera.json';

  const fetchCamera = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Erreur lors de la récupération de l\'image');
      const result = await response.json();
      setImageUrl(result?.imageUrl || '');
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
    fetchCamera();
    const interval = setInterval(fetchCamera, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default', alignItems: 'center', justifyContent: 'center' }}>
        <div className="h-64 flex flex-col items-center justify-center bg-[#FFF2F2] rounded-xl shadow animate-pulse">
          <div className="w-16 h-16 border-t-4 border-[#A9B5DF] border-solid rounded-full animate-spin"></div>
          <p className="mt-4 text-[#2D336B]">Chargement de la caméra...</p>
        </div>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <TopBar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <Box sx={{ flexGrow: 1, p: { xs: 1, md: 4 }, bgcolor: 'background.default' }}>
          {/* Contenu existant ici */}
          <div className="bg-[#A9B5DF] rounded-2xl p-6 shadow-md border-l-4 border-[#2D336B] transition-transform hover:scale-105 duration-300">
            <header className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-[#2D336B]">🎥 Caméra</h2>
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </header>
            {error ? (
              <div className="text-red-600">{error}</div>
            ) : (
              <div className="aspect-video rounded-lg overflow-hidden border border-[#7886C7] bg-[#FFF2F2] flex items-center justify-center transition-all duration-500">
                {imageUrl ? (
                  <img src={imageUrl} alt="Vue caméra" className="w-full h-full object-cover animate-fade-in" />
                ) : (
                  <span className="text-[#2D336B]">Aucune image disponible</span>
                )}
              </div>
            )}
          </div>
        </Box>
      </Box>
    </Box>
  );
};

export default SensorCamera; 