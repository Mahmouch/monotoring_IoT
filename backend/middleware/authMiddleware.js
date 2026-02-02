import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware pour vérifier l'authentification via JWT
 * Vérifie le token dans le header Authorization: Bearer <token>
 */
export const authMiddleware = async (req, res, next) => {
  try {
    // Récupérer le token depuis le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token manquant ou invalide. Format attendu : Bearer <token>',
      });
    }

    // Extraire le token (enlever "Bearer ")
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token manquant',
      });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Ajouter l'utilisateur à la requête pour l'utiliser dans les controllers
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide',
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expiré',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification du token',
      error: error.message,
    });
  }
};

/**
 * Middleware pour vérifier le rôle de l'utilisateur
 * @param {...string} roles - Les rôles autorisés (ex: 'admin', 'user')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Le rôle ${req.user.role} n'est pas autorisé à accéder à cette ressource`,
      });
    }

    next();
  };
};

/**
 * Middleware pour vérifier qu'un capteur spécifique est activé pour l'utilisateur
 * @param {string} sensorType - Le type de capteur ('temperature', 'humidity', 'pressure')
 */
export const requireSensor = (sensorType) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé',
      });
    }

    if (!req.user.selectedSensors || !req.user.selectedSensors[sensorType]) {
      return res.status(403).json({
        success: false,
        message: `Vous n'avez pas accès au capteur ${sensorType}. Veuillez l'activer dans vos paramètres.`,
      });
    }

    next();
  };
};