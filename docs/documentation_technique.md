# Documentation Technique

## Vue d'ensemble

Application complète de gestion automatisée des plannings pour contrôleurs aériens, développée avec React.js, Node.js/Express et PostgreSQL.

## Architecture

### Stack Technique

- **Frontend**: React.js 18 avec Tailwind CSS
- **Backend**: Node.js avec Express.js
- **Base de données**: PostgreSQL 14+
- **Communication**: API REST avec Axios
- **Authentification**: JWT (JSON Web Tokens)
- **Sécurité**: bcrypt, helmet, rate limiting

### Structure du Projet

```
planning/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuration (DB, variables d'env)
│   │   ├── middlewares/      # Middlewares (auth, validation)
│   │   ├── routes/           # Routes API
│   │   ├── controleurs/      # Contrôleurs
│   │   ├── services/         # Services métier (génération planning)
│   │   └── index.js          # Point d'entrée
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Composants réutilisables
│   │   ├── pages/            # Pages de l'application
│   │   ├── services/         # Services API
│   │   ├── store/            # State management (Zustand)
│   │   ├── utils/            # Utilitaires (export)
│   │   └── App.jsx           # Composant principal
│   └── package.json
└── database/
    └── schema.sql            # Schéma de la base de données
```

## Base de Données

### Tables Principales

#### agents
- `id_agent` (SERIAL PRIMARY KEY)
- `nom` (VARCHAR)
- `prenom` (VARCHAR)
- `email` (VARCHAR UNIQUE)
- `mot_de_passe` (VARCHAR)
- `qualifications` (VARCHAR[])
- `actif` (BOOLEAN)
- `role` (VARCHAR)
- `date_creation` (TIMESTAMP)
- `date_modification` (TIMESTAMP)

#### absences
- `id_absence` (SERIAL PRIMARY KEY)
- `id_agent` (INTEGER FK → agents)
- `type_absence` (VARCHAR)
- `date_debut` (DATE)
- `date_fin` (DATE)
- `motif` (TEXT)
- `date_creation` (TIMESTAMP)

#### plannings
- `id_planning` (SERIAL PRIMARY KEY)
- `mois` (INTEGER)
- `annee` (INTEGER)
- `statut` (VARCHAR)
- `date_generation` (TIMESTAMP)
- `date_modification` (TIMESTAMP)

#### affectations
- `id_affectation` (SERIAL PRIMARY KEY)
- `id_planning` (INTEGER FK → plannings)
- `id_agent` (INTEGER FK → agents)
- `date_service` (DATE)
- `quart` (VARCHAR)
- `position` (VARCHAR)
- `horaire_debut` (TIME)
- `horaire_fin` (TIME)
- `modifie_manuellement` (BOOLEAN)

#### historique_plannings
- `id_historique` (SERIAL PRIMARY KEY)
- `id_planning` (INTEGER FK → plannings)
- `action` (VARCHAR)
- `utilisateur` (VARCHAR)
- `date_action` (TIMESTAMP)
- `details` (JSONB)

### Index

```sql
CREATE INDEX idx_absences_agent ON absences(id_agent);
CREATE INDEX idx_absences_dates ON absences(date_debut, date_fin);
CREATE INDEX idx_affectations_planning ON affectations(id_planning);
CREATE INDEX idx_affectations_agent ON affectations(id_agent);
CREATE INDEX idx_affectations_date ON affectations(date_service);
CREATE INDEX idx_historique_planning ON historique_plannings(id_planning);
CREATE INDEX idx_plannings_periode ON plannings(mois, annee);
```

## API Backend

### Authentification

#### POST /api/auth/connexion
Connexion d'un utilisateur.

**Body:**
```json
{
  "email": "string",
  "motDePasse": "string"
}
```

**Réponse:**
```json
{
  "message": "Connexion réussie",
  "token": "jwt_token",
  "utilisateur": {
    "id": 1,
    "nom": "string",
    "prenom": "string",
    "email": "string",
    "role": "administrateur"
  }
}
```

### Gestion des Agents

#### GET /api/agents
Récupère tous les agents avec filtres optionnels.

**Query Parameters:**
- `actif` (boolean, optionnel)
- `qualification` (T|R|I, optionnel)

#### POST /api/agents
Ajoute un nouvel agent (admin uniquement).

**Body:**
```json
{
  "nom": "string",
  "prenom": "string",
  "email": "string",
  "qualifications": ["T", "R", "I"],
  "motDePasse": "string"
}
```

### Gestion des Absences

#### GET /api/absences
Récupère toutes les absences.

#### POST /api/absences
Ajoute une absence.

**Body:**
```json
{
  "idAgent": 1,
  "typeAbsence": "conge|stage|formation|maladie",
  "dateDebut": "YYYY-MM-DD",
  "dateFin": "YYYY-MM-DD",
  "motif": "string"
}
```

### Gestion des Plannings

#### POST /api/plannings/generer
Génère un planning automatiquement (admin uniquement).

**Body:**
```json
{
  "mois": 1-12,
  "annee": 2024,
  "continuerDuPrecedent": true
}
```

**Réponse:**
```json
{
  "message": "Planning généré avec succès",
  "idPlanning": 1,
  "statistiques": {
    "totalAffectations": 465,
    "totalConflits": 0,
    "agentsUtilises": 15
  },
  "conflits": []
}
```

#### GET /api/plannings/:mois/:annee
Récupère un planning spécifique.

## Algorithme de Génération

### Classe GenerateurPlanning

Le cœur de l'application réside dans l'algorithme de génération automatique des plannings.

#### Étapes de Génération

1. **Chargement des données**
   - Agents actifs avec qualifications
   - Absences du mois
   - Dernières affectations du mois précédent

2. **Parcours du mois**
   - Pour chaque jour
   - Pour chaque quart (matin, après-midi, nuit)
   - Pour chaque position (T, R, I)

3. **Sélection des agents**
   - Vérification qualification
   - Vérification absence
   - Respect des règles de rotation
   - Calcul d'un score pour chaque agent

4. **Affectation**
   - Sélection du meilleur agent
   - Mise à jour des affectations
   - Gestion des conflits

### Règles Métier Implémentées

#### Effectifs Requis
```javascript
const EFFECTIFS_REQUIS = {
  matin: { T: 2, R: 2, I: 3 },
  apres_midi: { T: 2, R: 2, I: 3 },
  nuit: { T: 2, R: 2, I: 4 }
};
```

#### Calcul du Score
```javascript
let score = 0;

// Préférer agents non travaillé récemment
score += joursDepuiseDerniereAffectation * 10;

// Bonus si quart correspond à rotation normale
if (quartRecommande === quart) score += 50;

// Pénalité pour équilibrer la charge
score -= affectationsCeMois * 5;
```

#### Règles de Rotation
- **Après-midi → Matin (J+1) → Nuit (J+1 ou J+2)**
- **Après nuit**: 2 jours de repos minimum
- **Reprise après repos**: Toujours par après-midi (J+5)
- **Nuit isolée**: Possible si effectif insuffisant

## Frontend

### State Management

Utilisation de Zustand pour la gestion globale de l'état :

```javascript
// authStore.js
export const useAuthStore = create(
  persist(
    (set, get) => ({
      utilisateur: null,
      token: null,
      connexion: (utilisateur, token) => { ... },
      deconnexion: () => { ... },
      estAuthentifie: () => { ... },
      estAdmin: () => { ... }
    }),
    { name: 'auth-storage' }
  )
);
```

### Composants Réutilisables

#### ModaleAgent
Formulaire d'ajout/modification d'agent avec validation côté client.

#### ModaleAbsence
Formulaire d'ajout/modification d'absence avec gestion des dates.

#### Layout
Structure de base avec Sidebar et Header.

### Export Excel/PDF

#### Export Excel (XLSX)
```javascript
export const exporterVersExcel = (planning, affectations, nomFichier) => {
  // Création des données
  // Formatage Excel
  // Téléchargement
};
```

#### Export PDF (jsPDF)
```javascript
export const exporterVersPDF = (planning, affectations, nomFichier) => {
  // Création du document
  // Ajout du tableau avec autoTable
  // Téléchargement
};
```

## Sécurité

### Authentification JWT
- Token stocké dans localStorage
- Envoi dans header Authorization
- Vérification middleware côté backend

### Hash des Mots de Passe
```javascript
const motDePasseHash = await bcrypt.hash(motDePasse, 10);
```

### Protection CSRF
- Headers personnalisés
- Validation CORS

### Rate Limiting
```javascript
const limiteur = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
```

## Performance

### Optimisations Backend
- Pool de connexions PostgreSQL (max 20)
- Index sur colonnes fréquemment interrogées
- Transactions pour opérations multiples

### Optimisations Frontend
- Code splitting avec React Router
- Chargement lazy des composants
- Mise en cache avec Zustand persist

## Déploiement

### Variables d'Environnement

**Backend (.env)**
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=planning_controleurs
DB_USER=postgres
DB_PASSWORD=password
JWT_SECRET=secret_key
JWT_EXPIRE=7d
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:5000/api
```

### Installation

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev

# Base de données
psql -U postgres -d planning_controleurs -f database/schema.sql
```

## Tests

### Tests Unitaires Backend
```bash
cd backend
npm test
```

### Tests Frontend
```bash
cd frontend
npm test
```

## Maintenance

### Backup Base de Données
```bash
pg_dump -U postgres planning_controleurs > backup.sql
```

### Logs
- Backend : Morgan pour logging HTTP
- Frontend : Console browser pour débogage

## Support

Pour toute question technique, consulter le code source ou contacter l'équipe de développement.

---

**Version**: 1.0.0  
**Dernière mise à jour**: Novembre 2025

