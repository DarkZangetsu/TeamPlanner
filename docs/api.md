# Documentation API

## Base URL

```
http://localhost:5000/api
```

## Authentification

Toutes les routes (sauf `/auth/connexion`) nécessitent un token JWT dans le header :

```
Authorization: Bearer <token>
```

---

## Authentification

### Connexion

```http
POST /auth/connexion
```

**Body**
```json
{
  "email": "admin@planning.fr",
  "motDePasse": "admin123"
}
```

**Réponse Success (200)**
```json
{
  "message": "Connexion réussie",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "utilisateur": {
    "id": 1,
    "nom": "Admin",
    "prenom": "Système",
    "email": "admin@planning.fr",
    "role": "administrateur"
  }
}
```

**Réponse Erreur (401)**
```json
{
  "erreur": "Email ou mot de passe incorrect"
}
```

### Déconnexion

```http
POST /auth/deconnexion
```

**Headers**
```
Authorization: Bearer <token>
```

**Réponse Success (200)**
```json
{
  "message": "Déconnexion réussie"
}
```

### Vérifier session

```http
GET /auth/verifier
```

**Réponse Success (200)**
```json
{
  "valide": true,
  "utilisateur": {
    "id": 1,
    "email": "admin@planning.fr",
    "role": "administrateur"
  }
}
```

---

## Agents

### Obtenir tous les agents

```http
GET /agents?actif=true&qualification=T
```

**Query Parameters**
- `actif` (boolean, optionnel) : Filtrer par statut
- `qualification` (T|R|I, optionnel) : Filtrer par qualification

**Réponse Success (200)**
```json
{
  "total": 10,
  "agents": [
    {
      "id_agent": 1,
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@planning.fr",
      "qualifications": ["T", "R"],
      "actif": true,
      "role": "utilisateur",
      "date_creation": "2024-11-01T10:00:00.000Z"
    }
  ]
}
```

### Obtenir un agent

```http
GET /agents/:id
```

**Réponse Success (200)**
```json
{
  "id_agent": 1,
  "nom": "Dupont",
  "prenom": "Jean",
  "email": "jean.dupont@planning.fr",
  "qualifications": ["T", "R"],
  "actif": true,
  "role": "utilisateur",
  "date_creation": "2024-11-01T10:00:00.000Z"
}
```

### Obtenir agents disponibles

```http
GET /agents/disponibles?dateDebut=2024-11-01&dateFin=2024-11-30&qualification=T
```

**Query Parameters**
- `dateDebut` (date, requis) : Date de début
- `dateFin` (date, requis) : Date de fin
- `qualification` (T|R|I, optionnel) : Filtrer par qualification

### Ajouter un agent (Admin)

```http
POST /agents
```

**Body**
```json
{
  "nom": "Martin",
  "prenom": "Sophie",
  "email": "sophie.martin@planning.fr",
  "qualifications": ["T", "R", "I"],
  "motDePasse": "password123",
  "role": "utilisateur"
}
```

**Réponse Success (201)**
```json
{
  "message": "Agent ajouté avec succès",
  "agent": {
    "id_agent": 11,
    "nom": "Martin",
    "prenom": "Sophie",
    "email": "sophie.martin@planning.fr",
    "qualifications": ["T", "R", "I"],
    "actif": true,
    "role": "utilisateur",
    "date_creation": "2024-11-07T10:00:00.000Z"
  }
}
```

### Modifier un agent (Admin)

```http
PUT /agents/:id
```

**Body** (tous les champs optionnels)
```json
{
  "nom": "Martin",
  "prenom": "Sophie",
  "email": "sophie.martin@planning.fr",
  "qualifications": ["T", "R", "I"],
  "actif": true
}
```

### Supprimer un agent (Admin)

```http
DELETE /agents/:id
```

**Réponse Success (200)**
```json
{
  "message": "Agent désactivé avec succès",
  "agent": {
    "id_agent": 11,
    "nom": "Martin",
    "prenom": "Sophie"
  }
}
```

---

## Absences

### Obtenir toutes les absences

```http
GET /absences?idAgent=1&typeAbsence=conge&dateDebut=2024-11-01&dateFin=2024-11-30
```

**Query Parameters**
- `idAgent` (integer, optionnel)
- `typeAbsence` (conge|stage|formation|maladie, optionnel)
- `dateDebut` (date, optionnel)
- `dateFin` (date, optionnel)

**Réponse Success (200)**
```json
{
  "total": 5,
  "absences": [
    {
      "id_absence": 1,
      "id_agent": 1,
      "nom": "Dupont",
      "prenom": "Jean",
      "type_absence": "conge",
      "date_debut": "2024-11-15",
      "date_fin": "2024-11-20",
      "motif": "Congés annuels",
      "date_creation": "2024-11-01T10:00:00.000Z"
    }
  ]
}
```

### Obtenir une absence

```http
GET /absences/:id
```

### Obtenir absences d'un agent

```http
GET /absences/agent/:id
```

### Ajouter une absence

```http
POST /absences
```

**Body**
```json
{
  "idAgent": 1,
  "typeAbsence": "conge",
  "dateDebut": "2024-11-15",
  "dateFin": "2024-11-20",
  "motif": "Congés annuels"
}
```

**Réponse Success (201)**
```json
{
  "message": "Absence ajoutée avec succès",
  "absence": {
    "id_absence": 1,
    "id_agent": 1,
    "type_absence": "conge",
    "date_debut": "2024-11-15",
    "date_fin": "2024-11-20",
    "motif": "Congés annuels",
    "date_creation": "2024-11-07T10:00:00.000Z"
  }
}
```

### Importer des absences (Admin)

```http
POST /absences/importer
```

**Body**
```json
{
  "absences": [
    {
      "idAgent": 1,
      "typeAbsence": "conge",
      "dateDebut": "2024-11-15",
      "dateFin": "2024-11-20",
      "motif": "Congés"
    },
    {
      "idAgent": 2,
      "typeAbsence": "formation",
      "dateDebut": "2024-11-10",
      "dateFin": "2024-11-12",
      "motif": "Formation sécurité"
    }
  ]
}
```

**Réponse Success (200)**
```json
{
  "message": "Import terminé: 2 absences importées",
  "resultats": {
    "succes": 2,
    "erreurs": []
  }
}
```

### Modifier une absence

```http
PUT /absences/:id
```

### Supprimer une absence

```http
DELETE /absences/:id
```

---

## Plannings

### Générer un planning (Admin)

```http
POST /plannings/generer
```

**Body**
```json
{
  "mois": 11,
  "annee": 2024,
  "continuerDuPrecedent": true
}
```

**Réponse Success (200)**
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

**Réponse avec conflits (200)**
```json
{
  "message": "Planning généré avec succès",
  "idPlanning": 1,
  "statistiques": {
    "totalAffectations": 450,
    "totalConflits": 15,
    "agentsUtilises": 15
  },
  "conflits": [
    {
      "date": "2024-11-15",
      "quart": "matin",
      "position": "T",
      "message": "Impossible de trouver un agent qualifié T pour le matin"
    }
  ]
}
```

### Obtenir un planning

```http
GET /plannings/:mois/:annee
```

**Réponse Success (200)**
```json
{
  "planning": {
    "id_planning": 1,
    "mois": 11,
    "annee": 2024,
    "statut": "brouillon",
    "date_generation": "2024-11-07T10:00:00.000Z",
    "date_modification": "2024-11-07T10:00:00.000Z"
  },
  "affectations": [
    {
      "id_affectation": 1,
      "id_agent": 1,
      "nom": "Dupont",
      "prenom": "Jean",
      "date_service": "2024-11-01",
      "quart": "matin",
      "position": "T",
      "horaire_debut": "06:00:00",
      "horaire_fin": "12:30:00",
      "modifie_manuellement": false
    }
  ]
}
```

### Obtenir un planning par ID

```http
GET /plannings/:id
```

### Obtenir tous les plannings

```http
GET /plannings/liste/tous
```

**Réponse Success (200)**
```json
{
  "total": 3,
  "plannings": [
    {
      "id_planning": 3,
      "mois": 11,
      "annee": 2024,
      "statut": "valide",
      "date_generation": "2024-11-07T10:00:00.000Z",
      "date_modification": "2024-11-07T12:00:00.000Z"
    }
  ]
}
```

### Ajouter une affectation (Admin)

```http
POST /plannings/:id/affectation
```

**Body**
```json
{
  "idAgent": 1,
  "dateService": "2024-11-15",
  "quart": "matin",
  "position": "T"
}
```

### Modifier une affectation (Admin)

```http
PUT /plannings/:id/affectation/:idAffectation
```

**Body**
```json
{
  "idAgent": 2,
  "position": "R"
}
```

### Supprimer une affectation (Admin)

```http
DELETE /plannings/:id/affectation/:idAffectation
```

### Valider un planning (Admin)

```http
PUT /plannings/:id/valider
```

**Réponse Success (200)**
```json
{
  "message": "Planning validé avec succès",
  "planning": {
    "id_planning": 1,
    "mois": 11,
    "annee": 2024,
    "statut": "valide",
    "date_modification": "2024-11-07T15:00:00.000Z"
  }
}
```

### Obtenir l'historique

```http
GET /plannings/historique/:id
```

**Réponse Success (200)**
```json
{
  "total": 5,
  "historique": [
    {
      "id_historique": 1,
      "id_planning": 1,
      "action": "Génération automatique",
      "utilisateur": "admin@planning.fr",
      "date_action": "2024-11-07T10:00:00.000Z",
      "details": {
        "statistiques": {
          "totalAffectations": 465,
          "totalConflits": 0
        }
      }
    }
  ]
}
```

---

## Codes d'Erreur

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès refusé |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

## Exemples avec cURL

### Connexion
```bash
curl -X POST http://localhost:5000/api/auth/connexion \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@planning.fr","motDePasse":"admin123"}'
```

### Obtenir les agents (avec token)
```bash
curl -X GET http://localhost:5000/api/agents \
  -H "Authorization: Bearer <votre_token>"
```

### Générer un planning
```bash
curl -X POST http://localhost:5000/api/plannings/generer \
  -H "Authorization: Bearer <votre_token>" \
  -H "Content-Type: application/json" \
  -d '{"mois":11,"annee":2024,"continuerDuPrecedent":true}'
```

---

**Version**: 1.0.0  
**Dernière mise à jour**: Novembre 2025

