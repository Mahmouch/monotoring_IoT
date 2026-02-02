# Projet IoT - Frontend React + Backend Node.js

Application IoT complète avec authentification JWT, gestion des rôles (admin/user), et dashboard de monitoring.

## 📋 Table des matières

- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Démarrage](#démarrage)
- [Structure du projet](#structure-du-projet)
- [Documentation API](#documentation-api)
- [Fonctionnalités](#fonctionnalités)

## 🔧 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

### 1. Node.js
- **Version requise** : Node.js 18 ou supérieure
- **Téléchargement** : https://nodejs.org/
- **Vérification** :
  ```bash
  node --version
  npm --version
  ```

### 2. MongoDB
Vous avez deux options :

#### Option A : MongoDB Local
- **Téléchargement** : https://www.mongodb.com/try/download/community
- **Installation** : Suivez les instructions pour votre système d'exploitation
- **Démarrage** : Le service MongoDB doit être démarré

#### Option B : MongoDB Atlas (Recommandé)
- **Créer un compte gratuit** : https://www.mongodb.com/cloud/atlas
- **Créer un cluster gratuit** (M0)
- **Obtenir l'URI de connexion** : 
  - Cliquez sur "Connect" → "Connect your application"
  - Copiez l'URI (format : `mongodb+srv://username:password@cluster.mongodb.net/...`)

## 🚀 Installation

### Backend

1. **Naviguer vers le dossier backend** :
   ```bash
   cd backend
   ```

2. **Installer les dépendances** :
   ```bash
   npm install
   ```

3. **Créer le fichier `.env`** :
   ```bash
   # Windows
   copy env.example .env
   
   # Linux/Mac
   cp env.example .env
   ```

4. **Configurer les variables d'environnement** :
   Ouvrez `.env` et modifiez :
   ```env
   MONGO_URI=mongodb://localhost:27017/iot_db
   # Ou pour MongoDB Atlas :
   # MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/iot_db?retryWrites=true&w=majority
   
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   REFRESH_SECRET=your_super_secret_refresh_token_key_change_this_in_production
   
   PORT=5000
   ```

   ⚠️ **Important** : Changez les secrets JWT avec des valeurs aléatoires et sécurisées !

### Frontend

1. **Revenir à la racine du projet** :
   ```bash
   cd ..
   ```

2. **Installer les dépendances** :
   ```bash
   npm install
   ```

   Cela installera notamment :
   - `react-router-dom` pour la navigation
   - Toutes les dépendances React existantes

## ⚙️ Configuration

### Backend

Le fichier `.env` dans `backend/` doit contenir :
- `MONGO_URI` : URI de connexion MongoDB
- `JWT_SECRET` : Secret pour signer les access tokens
- `REFRESH_SECRET` : Secret pour signer les refresh tokens
- `PORT` : Port du serveur (défaut : 5000)

### Frontend

Le service d'authentification (`src/services/authService.js`) est configuré pour se connecter à :
- `http://localhost:5000/api`

Si votre backend tourne sur un autre port, modifiez `API_BASE_URL` dans `src/services/authService.js`.

## 🎯 Démarrage

### 1. Démarrer le Backend

```bash
cd backend
npm run dev
```

Le serveur sera accessible sur : `http://localhost:5000`

Vous devriez voir :
```
✅ MongoDB connecté : ...
🚀 Serveur démarré sur le port 5000
📍 URL: http://localhost:5000
```

### 2. Démarrer le Frontend

Dans un **nouveau terminal** :

```bash
# À la racine du projet
npm run dev
```

Le frontend sera accessible sur : `http://localhost:5173` (ou un autre port si 5173 est occupé)

### 3. Accéder à l'application

1. Ouvrez votre navigateur : `http://localhost:5173`
2. Vous serez redirigé vers `/login`
3. Créez un compte ou connectez-vous

## 📁 Structure du projet

```
copie_IoT/
├── backend/                    # Backend Node.js + Express + MongoDB
│   ├── config/
│   │   └── db.js              # Connexion MongoDB
│   ├── controllers/
│   │   ├── authController.js  # Logique authentification
│   │   └── userController.js  # Logique utilisateur
│   ├── middleware/
│   │   ├── authMiddleware.js   # Vérification JWT
│   │   └── roleMiddleware.js   # Vérification rôles
│   ├── models/
│   │   └── User.js             # Modèle User (Mongoose)
│   ├── routes/
│   │   ├── authRoutes.js       # Routes authentification
│   │   └── userRoutes.js       # Routes utilisateur
│   ├── server.js               # Point d'entrée
│   ├── package.json
│   ├── env.example
│   └── README.md               # Documentation backend
│
├── src/                        # Frontend React
│   ├── components/
│   │   ├── Dashboard/          # Composants dashboard
│   │   ├── History/            # Composants historique
│   │   └── PrivateRoute.jsx    # Protection des routes
│   ├── context/
│   │   └── AuthContext.jsx     # Context authentification
│   ├── pages/
│   │   ├── Login.jsx           # Page de connexion
│   │   ├── Register.jsx        # Page d'enregistrement
│   │   └── AdminDashboard.jsx  # Dashboard admin
│   ├── services/
│   │   └── authService.js      # Service API authentification
│   ├── App.jsx                 # Routes principales
│   └── main.jsx                # Point d'entrée
│
├── package.json
└── README.md                    # Ce fichier
```

## 📚 Documentation API

### Routes d'authentification (Public)

#### `POST /api/auth/register`
Enregistrer un nouvel utilisateur.

**Body** :
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Réponse** :
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

#### `POST /api/auth/login`
Connecter un utilisateur.

**Body** :
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Réponse** : Même format que `/register`

### Routes protégées

#### `GET /api/profile`
Obtenir le profil de l'utilisateur connecté.

**Headers** :
```
Authorization: Bearer <accessToken>
```

### Routes Admin

#### `GET /api/users`
Liste tous les utilisateurs (admin uniquement).

#### `PUT /api/users/:id/role`
Modifier le rôle d'un utilisateur.

**Body** :
```json
{
  "role": "admin"
}
```

#### `DELETE /api/users/:id`
Supprimer un utilisateur.

📖 **Documentation complète** : Voir `backend/README.md`

## ✨ Fonctionnalités

### Backend
- ✅ Authentification JWT (access + refresh tokens)
- ✅ Hashage des mots de passe (bcrypt)
- ✅ Gestion des rôles (admin/user)
- ✅ Protection des routes par middleware
- ✅ Validation des données
- ✅ Sécurité (Helmet, CORS)
- ✅ API REST complète

### Frontend
- ✅ Pages Login et Register (TailwindCSS)
- ✅ AuthContext pour gestion globale de l'authentification
- ✅ PrivateRoute pour protéger les routes
- ✅ Redirection automatique selon le rôle
- ✅ Service API pour communication avec le backend
- ✅ Interface moderne et responsive

### Routes Frontend

- `/login` - Page de connexion
- `/register` - Page d'enregistrement
- `/dashboard` - Dashboard utilisateur (protégé)
- `/admin/dashboard` - Dashboard admin (protégé, admin uniquement)
- `/history` - Historique (protégé)
- `/Sensortem`, `/SensorWaterLevel`, `/SensorGas`, `/SensorCamera` - Capteurs (protégés)

## 🔐 Créer un utilisateur Admin

Par défaut, tous les nouveaux utilisateurs ont le rôle `user`. Pour créer un admin :

### Option 1 : Via MongoDB

```javascript
// Dans MongoDB Compass ou mongo shell
use iot_db
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

### Option 2 : Via l'API (si vous êtes déjà admin)

```bash
PUT /api/users/:id/role
{
  "role": "admin"
}
```

## 🧪 Tester l'API

### Avec Postman

1. **Créer un utilisateur** :
   - POST `http://localhost:5000/api/auth/register`
   - Body : `{ "name": "Test", "email": "test@test.com", "password": "test123" }`

2. **Se connecter** :
   - POST `http://localhost:5000/api/auth/login`
   - Body : `{ "email": "test@test.com", "password": "test123" }`
   - **Copier le `accessToken`**

3. **Accéder au profil** :
   - GET `http://localhost:5000/api/profile`
   - Headers : `Authorization: Bearer <accessToken>`

## 🐛 Dépannage

### Erreur de connexion MongoDB
- Vérifiez que MongoDB est démarré (si local)
- Vérifiez l'URI dans `backend/.env`
- Vérifiez les credentials MongoDB Atlas

### Erreur CORS
- Vérifiez que le backend tourne sur le port 5000
- Vérifiez la configuration CORS dans `backend/server.js`

### Token invalide
- Vérifiez que le token n'est pas expiré (15 min par défaut)
- Utilisez le refresh token pour obtenir un nouveau access token
- Reconnectez-vous si nécessaire

### Routes non protégées
- Vérifiez que `PrivateRoute` entoure bien les composants dans `App.jsx`
- Vérifiez que `AuthProvider` entoure l'application dans `main.jsx`

## 📝 Notes

- Les tokens sont stockés dans `localStorage`
- Les access tokens expirent après 15 minutes
- Les refresh tokens expirent après 7 jours
- Un admin ne peut pas modifier/supprimer son propre compte

## 🚀 Prochaines étapes

- [ ] Ajouter la gestion des refresh tokens automatique
- [ ] Implémenter un système de blacklist pour les tokens
- [ ] Ajouter la limitation de taux (rate limiting)
- [ ] Ajouter des tests unitaires et d'intégration
- [ ] Ajouter la gestion des erreurs globales

---

**Développé avec ❤️ pour le projet IoT**
