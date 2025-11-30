# Application de Gestion Automatisée des Plannings du Personnel

## Description

Application complète de gestion automatisée des plannings pour contrôleurs aériens. L'application gère trois qualifications (T: Tour de contrôle, R: Approche, I: En route) et génère automatiquement des plannings mensuels en respectant des contraintes strictes.

## Stack Technique

- **Frontend**: React.js avec Tailwind CSS
- **Backend**: Node.js avec Express.js
- **Base de données**: PostgreSQL
- **Communication API**: Axios
- **Icônes**: lucide-react

## Structure du Projet

```
planning/
├── backend/          # API Node.js/Express
├── frontend/         # Application React
├── database/         # Schémas et migrations SQL
└── README.md
```

## Installation

### Prérequis

- Node.js (v18 ou supérieur)
- PostgreSQL (v14 ou supérieur)
- npm ou yarn

### Configuration de la Base de Données

1. Créer une base de données PostgreSQL:
```sql
CREATE DATABASE planning_controleurs;
```

2. Exécuter le schéma de base de données:
```bash
psql -U postgres -d planning_controleurs -f database/schema.sql
```

### Installation du Backend

```bash
cd backend
npm install
cp .env.exemple .env
# Configurer les variables d'environnement dans .env
npm run dev
```

### Installation du Frontend

```bash
cd frontend
npm install
npm run dev
```

## Fonctionnalités Principales

### Gestion des Agents
- Ajout, modification et suppression d'agents
- Gestion des qualifications (T, R, I)
- Recherche et filtrage

### Gestion des Absences
- Enregistrement des absences (congés, stages, formations, maladie)
- Import CSV/Excel
- Calendrier visuel

### Génération Automatique des Plannings
- Génération mensuelle avec respect des contraintes
- Algorithme intelligent de rotation
- Gestion des effectifs requis par quart

### Contraintes Métier

#### Horaires et Effectifs
- **Matin (06h00-12h30)**: 2T, 2R, 3I
- **Après-midi (12h30-18h30)**: 2T, 2R, 3I
- **Nuit (18h30-06h00 J+1)**: 2T, 2R, 4I

#### Règles de Rotation
- Schéma normal: Après-midi (J) → Matin (J+1) → Nuit (J+1 ou J+2)
- Après un quart de nuit: 2 jours de repos obligatoires
- Reprise après repos: Toujours par un après-midi (J+5)
- Possibilité de quart de nuit isolé

### Modification Manuelle
- Édition des affectations par double-clic
- Vérification des contraintes en temps réel
- Indicateurs visuels des modifications

### Export
- Export Excel avec formatage professionnel
- Export PDF avec mise en page soignée
- Filtres personnalisables

### Historique
- Journal de toutes les modifications
- Consultation des anciennes versions
- Filtrage par date et utilisateur

## Design

### Charte Graphique
- **Thème principal**: Bleu ciel (couleur dominante)
- **Sidebar**: Bleu foncé avec texte blanc
- **Palette**: Maximum 5 couleurs
- **Style**: Moderne, professionnel et épuré

## Sécurité

- Authentification JWT
- Hash des mots de passe avec bcrypt
- Protection CSRF
- Validation et sanitization des entrées
- Rate limiting

## Documentation

- [Guide Utilisateur](docs/guide_utilisateur.md)
- [Documentation Technique](docs/documentation_technique.md)
- [Documentation API](docs/api.md)

## Support

Pour toute question ou problème, veuillez contacter l'équipe de développement.

## Licence

Tous droits réservés © 2025

