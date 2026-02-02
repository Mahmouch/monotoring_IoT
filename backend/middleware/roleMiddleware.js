/**
 * Middleware pour vérifier les permissions selon le rôle
 * Doit être utilisé après authMiddleware
 * 
 * @param {string|string[]} allowedRoles - Rôle(s) autorisé(s) ('admin', 'user', ou ['admin', 'user'])
 */
export const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    // Vérifier que authMiddleware a été appelé avant
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise',
      });
    }

    // Convertir allowedRoles en tableau si c'est une string
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    // Vérifier si le rôle de l'utilisateur est autorisé
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Permissions insuffisantes.',
      });
    }

    next();
  };
};

