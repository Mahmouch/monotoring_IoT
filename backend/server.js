import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();

// Connexion à MongoDB
connectDB();

// Middlewares de sécurité
app.use(helmet()); // Protège contre les vulnérabilités courantes

// CORS - Configurer selon vos besoins
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173', // Vite par défaut
    credentials: true, // Permet l'envoi de cookies/credentials
  })
);

// Parser pour JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route de test
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Backend IoT - Serveur actif',
    version: '1.0.0',
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Route 404 pour les routes non trouvées
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée',
  });
});

// Middleware de gestion d'erreurs global
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Erreur serveur interne',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Port du serveur
const PORT = process.env.PORT || 5000;

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV || 'development'}`);
});

