import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

/**
 * Context pour gérer l'authentification globale
 */
const AuthContext = createContext(null);

/**
 * Provider d'authentification
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  /**
   * Vérifier si l'utilisateur est connecté au chargement
   */
  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Vérifier l'authentification et charger le profil
   */
  const checkAuth = async () => {
    try {
      if (authService.isAuthenticated()) {
        const response = await authService.getProfile();
        setUser(response.data.user);
      }
    } catch (error) {
      // Token invalide ou expiré
      console.error('Erreur de vérification auth:', error);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Connecter un utilisateur
   */
  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await authService.login(email, password);
      const userData = response.data.user;

      setUser(userData);

      // Rediriger selon le rôle
      if (userData.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }

      return { success: true, data: userData };
    } catch (error) {
      const errorMessage = error.message || 'Erreur lors de la connexion';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Enregistrer un nouvel utilisateur avec ses capteurs
   */
  const register = async (name, email, password, sensors) => {
    try {
      setError(null);
      setLoading(true);

      // Envoyer les capteurs sélectionnés au backend
      const response = await authService.register(name, email, password, sensors);
      const userData = response.data.user;

      setUser(userData);

      // Rediriger selon le rôle
      if (userData.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }

      return { success: true, data: userData };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Erreur lors de l\'enregistrement';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mettre à jour les capteurs de l'utilisateur
   */
  const updateSensors = async (sensors) => {
    try {
      setError(null);
      setLoading(true);

      const response = await authService.updateSensors(sensors);
      const updatedUser = response.data.user;

      setUser(updatedUser);

      return { success: true, data: updatedUser };
    } catch (error) {
      const errorMessage = error.message || 'Erreur lors de la mise à jour des capteurs';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Vérifier si un capteur spécifique est activé pour l'utilisateur
   */
  const hasSensor = (sensorType) => {
    if (!user || !user.selectedSensors) return false;
    return user.selectedSensors[sensorType] === true;
  };

  /**
   * Obtenir la liste des capteurs actifs
   */
  const getActiveSensors = () => {
    if (!user || !user.selectedSensors) return [];
    
    return Object.entries(user.selectedSensors)
      .filter(([_, isActive]) => isActive)
      .map(([sensorType, _]) => sensorType);
  };

  /**
   * Déconnecter l'utilisateur
   */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      setUser(null);
      setError(null);
      navigate('/login');
    }
  };

  /**
   * Rafraîchir le token et recharger le profil
   */
  const refreshAuth = async () => {
    try {
      await authService.refreshToken();
      await checkAuth();
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error);
      logout();
    }
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshAuth,
    checkAuth,
    updateSensors,
    hasSensor,
    getActiveSensors,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook pour utiliser le contexte d'authentification
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export default AuthContext;