import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Génère un access token JWT
 */
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
};

/**
 * Génère un refresh token JWT
 */
const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Enregistrer un nouvel utilisateur avec ses capteurs
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, selectedSensors } = req.body;

    // Validation des champs requis
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir tous les champs requis (name, email, password)',
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé',
      });
    }

    // Valider les capteurs (au moins un doit être sélectionné)
    if (selectedSensors) {
      const hasAtLeastOneSensor = Object.values(selectedSensors).some(
        (value) => value === true
      );
      if (!hasAtLeastOneSensor) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez sélectionner au moins un capteur',
        });
      }
    }

    // Créer le nouvel utilisateur avec les capteurs sélectionnés
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password, // Sera hashé automatiquement par le pre-save hook
      role: 'user', // Par défaut, tous les utilisateurs sont 'user'
      selectedSensors: selectedSensors || {
        temperature: false,
        humidity: false,
        pressure: false,
      },
    });

    // Générer les tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Retourner les informations de l'utilisateur (sans le password)
    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          selectedSensors: user.selectedSensors,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    // Gérer les erreurs de validation Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'utilisateur',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Connecter un utilisateur
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation des champs requis
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un email et un mot de passe',
      });
    }

    // Trouver l'utilisateur et inclure le password (select: false par défaut)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Générer les tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Retourner les informations de l'utilisateur avec ses capteurs
    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          selectedSensors: user.selectedSensors,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/auth/profile
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
export const getProfile = async (req, res) => {
  try {
    // req.user est défini par le middleware protect
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          selectedSensors: user.selectedSensors,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/auth/sensors
 * @desc    Mettre à jour les capteurs de l'utilisateur
 * @access  Private
 */
export const updateSensors = async (req, res) => {
  try {
    const { selectedSensors } = req.body;

    // Validation - au moins un capteur doit être sélectionné
    if (!selectedSensors) {
      return res.status(400).json({
        success: false,
        message: 'Aucun capteur fourni',
      });
    }

    const hasAtLeastOneSensor = Object.values(selectedSensors).some(
      (value) => value === true
    );

    if (!hasAtLeastOneSensor) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez sélectionner au moins un capteur',
      });
    }

    // Mettre à jour l'utilisateur
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { selectedSensors },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Capteurs mis à jour avec succès',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          selectedSensors: user.selectedSensors,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des capteurs',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnecter un utilisateur (côté serveur, on pourrait invalider le refresh token)
 * @access  Public (mais généralement utilisé après authentification)
 * 
 * Note: Avec JWT stateless, la déconnexion se fait principalement côté client.
 * Pour une invalidation côté serveur, il faudrait une blacklist de tokens.
 * Ici, on retourne simplement un message de succès.
 */
export const logout = async (req, res) => {
  try {
    // En production, vous pourriez ajouter le refresh token à une blacklist
    // Pour l'instant, on retourne simplement un succès
    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie. Veuillez supprimer les tokens côté client.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la déconnexion',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/auth/refresh
 * @desc    Rafraîchir l'access token avec un refresh token
 * @access  Public
 */
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token manquant',
      });
    }

    // Vérifier le refresh token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    // Vérifier que l'utilisateur existe toujours
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Générer un nouveau access token
    const newAccessToken = generateAccessToken(user._id);

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token invalide ou expiré',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors du rafraîchissement du token',
      error: error.message,
    });
  }
};