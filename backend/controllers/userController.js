import User from '../models/User.js';

/**
 * @route   GET /api/profile
 * @desc    Obtenir les informations de l'utilisateur connecté
 * @access  Private (User)
 */
export const getProfile = async (req, res) => {
  try {
    // req.user est défini par authMiddleware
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
 * @route   PUT /api/profile/sensors
 * @desc    Mettre à jour les capteurs de l'utilisateur connecté
 * @access  Private (User)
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
 * @route   GET /api/users
 * @desc    Obtenir tous les utilisateurs (admin seulement)
 * @access  Private (Admin)
 */
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/users/:id/role
 * @desc    Modifier le rôle d'un utilisateur (admin seulement)
 * @access  Private (Admin)
 */
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validation du rôle
    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rôle invalide. Les valeurs autorisées sont : admin, user',
      });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Empêcher un admin de changer son propre rôle (sécurité)
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas modifier votre propre rôle',
      });
    }

    // Mettre à jour le rôle
    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Rôle mis à jour avec succès',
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
      message: 'Erreur lors de la mise à jour du rôle',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/users/:id/sensors
 * @desc    Modifier les capteurs d'un utilisateur (admin seulement)
 * @access  Private (Admin)
 */
export const updateUserSensors = async (req, res) => {
  try {
    const { id } = req.params;
    const { selectedSensors } = req.body;

    // Validation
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
        message: 'Au moins un capteur doit être sélectionné',
      });
    }

    // Vérifier que l'utilisateur existe
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Mettre à jour les capteurs
    user.selectedSensors = selectedSensors;
    await user.save();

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
 * @route   DELETE /api/users/:id
 * @desc    Supprimer un utilisateur (admin seulement)
 * @access  Private (Admin)
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que l'utilisateur existe
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Empêcher un admin de se supprimer lui-même (sécurité)
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer votre propre compte',
      });
    }

    // Supprimer l'utilisateur
    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé avec succès',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'utilisateur',
      error: error.message,
    });
  }
};