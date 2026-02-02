import express from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  getProfile,
  updateSensors,
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * Routes publiques (sans authentification)
 */

/**
 * @route   POST /api/auth/register
 * @desc    Enregistrer un nouvel utilisateur avec ses capteurs
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    Connecter un utilisateur
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnecter un utilisateur
 * @access  Public
 */
router.post('/logout', logout);

/**
 * @route   POST /api/auth/refresh
 * @desc    Rafraîchir l'access token
 * @access  Public
 */
router.post('/refresh', refreshToken);

/**
 * Routes protégées (authentification requise)
 */

/**
 * @route   GET /api/auth/profile
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
router.get('/profile', authMiddleware, getProfile);

/**
 * @route   PUT /api/auth/sensors
 * @desc    Mettre à jour les capteurs de l'utilisateur
 * @access  Private
 */
router.put('/sensors', authMiddleware, updateSensors);

export default router;