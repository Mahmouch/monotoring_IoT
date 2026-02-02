/**
 * Service API pour l'authentification
 * Gère toutes les requêtes HTTP vers le backend
 */

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Effectue une requête fetch avec gestion des erreurs
 */
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('accessToken');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Une erreur est survenue');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

/**
 * Service d'authentification
 */
export const authService = {
  /**
   * Enregistrer un nouvel utilisateur
   * @param {string} name - Nom de l'utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Promise<Object>} Données de l'utilisateur et tokens
   */
  register: async (name, email, password) => {
    const response = await fetchAPI('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });

    // Stocker les tokens
    if (response.data?.accessToken && response.data?.refreshToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
    }

    return response;
  },

  /**
   * Connecter un utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Promise<Object>} Données de l'utilisateur et tokens
   */
  login: async (email, password) => {
    const response = await fetchAPI('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    // Stocker les tokens
    if (response.data?.accessToken && response.data?.refreshToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
    }

    return response;
  },

  /**
   * Obtenir le profil de l'utilisateur connecté
   * @returns {Promise<Object>} Données de l'utilisateur
   */
  getProfile: async () => {
    const response = await fetchAPI('/profile', {
      method: 'GET',
    });
    return response;
  },

  /**
   * Rafraîchir l'access token
   * @returns {Promise<Object>} Nouveau access token
   */
  refreshToken: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      throw new Error('Refresh token manquant');
    }

    const response = await fetchAPI('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });

    // Mettre à jour l'access token
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }

    return response;
  },

  /**
   * Déconnecter l'utilisateur
   */
  logout: async () => {
    try {
      await fetchAPI('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Supprimer les tokens même en cas d'erreur
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   * @returns {boolean}
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('accessToken');
  },
};

export default authService;

