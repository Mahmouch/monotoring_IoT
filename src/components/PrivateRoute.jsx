import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Composant pour protéger les routes
 * Redirige vers /login si l'utilisateur n'est pas connecté
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Composants à rendre si authentifié
 * @param {string} props.requiredRole - Rôle requis ('admin' ou 'user'), optionnel
 */
const PrivateRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Afficher un loader pendant la vérification
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Rediriger vers login si non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Vérifier le rôle si requis
  if (requiredRole && user?.role !== requiredRole) {
    // Si l'utilisateur n'a pas le bon rôle, rediriger vers le dashboard approprié
    if (user?.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  // Rendre les enfants si tout est OK
  return <>{children}</>;
};

export default PrivateRoute;

