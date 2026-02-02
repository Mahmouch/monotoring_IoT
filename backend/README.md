# Backend Node.js + Express + MongoDB

Backend complet pour projet IoT avec authentification JWT et gestion des rôles (admin/user).

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** (version 18 ou supérieure)
  - Télécharger depuis : https://nodejs.org/
  - Vérifier l'installation : `node --version`
  - Vérifier npm : `npm --version`

- **MongoDB** (version 6 ou supérieure)
  - **Option 1 : MongoDB local**
    - Télécharger depuis : https://www.mongodb.com/try/download/community
    - Installer et démarrer le service MongoDB
  - **Option 2 : MongoDB Atlas** (recommandé pour le développement)
    - Créer un compte gratuit : https://www.mongodb.com/cloud/atlas
    - Créer un cluster gratuit
    - Obtenir l'URI de connexion

## 🚀 Installation

### 1. Installer les dépendances

```bash
cd backend
npm install
```

Cette commande installera :
- `express` - Framework web
- `mongoose` - ODM pour MongoDB
- `bcrypt` - Hashage des mots de passe
- `jsonwebtoken` - Gestion des tokens JWT
- `cors` - Gestion CORS
- `dotenv` - Variables d'environnement
- `helmet` - Sécurité HTTP

### 2. Configuration des variables d'environnement

Créez un fichier `.env` à la racine du dossier `backend/` :

```bash
cp .env.example .env
```

Puis modifiez le fichier `.env` avec vos valeurs :

```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/iot_db
# Ou pour MongoDB Atlas :
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/iot_db?retryWrites=true&w=majority

# JWT Secrets (changez ces valeurs en production !)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
REFRESH_SECRET=your_super_secret_refresh_token_key_change_this_in_production

# Server Port
PORT=5000

# Token Expiration (optionnel)
# JWT_EXPIRES_IN=15m
# REFRESH_EXPIRES_IN=7d
```

**⚠️ Important :** Changez les secrets JWT en production avec des valeurs aléatoires et sécurisées !

### 3. Démarrer le serveur

**Mode développement** (avec rechargement automatique) :
```bash
npm run dev
```

**Mode production** :
```bash
npm start
```

Le serveur sera accessible sur : `http://localhost:5000`

## 📚 Documentation de l'API

### Base URL
```
http://localhost:5000/api
```

### Routes d'authentification (Public)

#### POST `/api/auth/register`
Enregistrer un nouvel utilisateur.

**Body (JSON) :**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Réponse (201) :**
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "user": {
      "id": "64f...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

#### POST `/api/auth/login`
Connecter un utilisateur.

**Body (JSON) :**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "id": "64f...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

#### POST `/api/auth/logout`
Déconnecter un utilisateur.

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Déconnexion réussie. Veuillez supprimer les tokens côté client."
}
```

---

#### POST `/api/auth/refresh`
Rafraîchir l'access token avec un refresh token.

**Body (JSON) :**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc..."
  }
}
```

---

### Routes utilisateur (Protégées)

#### GET `/api/profile`
Obtenir les informations de l'utilisateur connecté.

**Headers :**
```
Authorization: Bearer <accessToken>
```

**Réponse (200) :**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64f...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### Routes admin (Protégées - Admin uniquement)

#### GET `/api/users`
Obtenir tous les utilisateurs.

**Headers :**
```
Authorization: Bearer <accessToken>
```

**Réponse (200) :**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "users": [
      {
        "id": "64f...",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user"
      }
    ]
  }
}
```

---

#### PUT `/api/users/:id/role`
Modifier le rôle d'un utilisateur.

**Headers :**
```
Authorization: Bearer <accessToken>
```

**Body (JSON) :**
```json
{
  "role": "admin"
}
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Rôle mis à jour avec succès",
  "data": {
    "user": {
      "id": "64f...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin"
    }
  }
}
```

---

#### DELETE `/api/users/:id`
Supprimer un utilisateur.

**Headers :**
```
Authorization: Bearer <accessToken>
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Utilisateur supprimé avec succès"
}
```

---

## 🧪 Tester l'API avec Postman

### 1. Créer un utilisateur

1. Méthode : `POST`
2. URL : `http://localhost:5000/api/auth/register`
3. Headers : `Content-Type: application/json`
4. Body (raw JSON) :
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123"
}
```

### 2. Se connecter

1. Méthode : `POST`
2. URL : `http://localhost:5000/api/auth/login`
3. Headers : `Content-Type: application/json`
4. Body (raw JSON) :
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

5. **Copier le `accessToken`** de la réponse

### 3. Accéder à une route protégée

1. Méthode : `GET`
2. URL : `http://localhost:5000/api/profile`
3. Headers :
   - `Content-Type: application/json`
   - `Authorization: Bearer <votre_accessToken>`

### 4. Créer un admin (via MongoDB)

Pour créer un utilisateur admin, vous pouvez :

**Option A : Via MongoDB Compass ou mongo shell**
```javascript
use iot_db
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

**Option B : Via l'API (si vous êtes déjà admin)**
```json
PUT /api/users/:id/role
{
  "role": "admin"
}
```

## 🔒 Sécurité

- ✅ Mots de passe hashés avec bcrypt (10 rounds)
- ✅ JWT avec expiration (15 min pour access token, 7 jours pour refresh token)
- ✅ Helmet pour la sécurité HTTP
- ✅ CORS configuré
- ✅ Validation des données
- ✅ Protection des routes par rôle

## 📁 Structure du projet

```
backend/
├── config/
│   └── db.js              # Connexion MongoDB
├── controllers/
│   ├── authController.js   # Logique d'authentification
│   └── userController.js   # Logique utilisateur
├── middleware/
│   ├── authMiddleware.js   # Vérification JWT
│   └── roleMiddleware.js   # Vérification des rôles
├── models/
│   └── User.js             # Modèle User (Mongoose)
├── routes/
│   ├── authRoutes.js       # Routes d'authentification
│   └── userRoutes.js       # Routes utilisateur
├── .env                    # Variables d'environnement (à créer)
├── .env.example            # Exemple de variables d'environnement
├── package.json
├── server.js               # Point d'entrée
└── README.md
```

## 🔗 Intégration avec React

Dans votre frontend React, vous pouvez utiliser les tokens ainsi :

```javascript
// Stocker les tokens après login
localStorage.setItem('accessToken', data.accessToken);
localStorage.setItem('refreshToken', data.refreshToken);

// Utiliser le token dans les requêtes
const response = await fetch('http://localhost:5000/api/profile', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
    'Content-Type': 'application/json'
  }
});
```

## 🐛 Dépannage

### Erreur de connexion MongoDB
- Vérifiez que MongoDB est démarré (si local)
- Vérifiez l'URI dans `.env`
- Vérifiez les credentials MongoDB Atlas

### Erreur "Token invalide"
- Vérifiez que le header `Authorization` est bien formaté : `Bearer <token>`
- Vérifiez que le token n'est pas expiré
- Vérifiez que `JWT_SECRET` est correct dans `.env`

### Erreur "Permissions insuffisantes"
- Vérifiez que l'utilisateur a le bon rôle (admin pour les routes admin)
- Vérifiez que le token correspond à un utilisateur valide

## 📝 Notes

- Les mots de passe sont automatiquement hashés avant sauvegarde
- Les tokens expirent après 15 minutes (access) et 7 jours (refresh)
- Par défaut, tous les nouveaux utilisateurs ont le rôle `user`
- Un admin ne peut pas modifier/supprimer son propre compte (sécurité)

## 🚀 Prochaines étapes

- [ ] Ajouter la validation des emails avec un service externe
- [ ] Implémenter un système de blacklist pour les refresh tokens
- [ ] Ajouter la limitation de taux (rate limiting)
- [ ] Ajouter des logs avec Winston ou Morgan
- [ ] Ajouter des tests unitaires et d'intégration

