import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import {
  getProfile,
  getUsers,
  updateUserRole,
  deleteUser,
} from '../controllers/userController.js';

const router = express.Router();

/**
 * @route   GET /api/profile
 * @desc    Obtenir les informations de l'utilisateur connecté
 * @access  Private (User)
 */
router.get('/profile', authMiddleware, getProfile);

/**
 * @route   GET /api/users
 * @desc    Obtenir tous les utilisateurs
 * @access  Private (Admin)
 */
router.get('/', authMiddleware, roleMiddleware('admin'), getUsers);

/**
 * @route   PUT /api/users/:id/role
 * @desc    Modifier le rôle d'un utilisateur
 * @access  Private (Admin)
 */
router.put('/:id/role', authMiddleware, roleMiddleware('admin'), updateUserRole);

/**
 * @route   DELETE /api/users/:id
 * @desc    Supprimer un utilisateur
 * @access  Private (Admin)
 */
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteUser);

export default router;

