# Guide Utilisateur - Application de Gestion des Plannings

## Introduction

Bienvenue dans l'application de gestion automatisée des plannings pour contrôleurs aériens. Ce guide vous aidera à utiliser efficacement toutes les fonctionnalités de l'application.

## Connexion

### Première connexion

1. Accédez à l'application via votre navigateur web
2. Sur la page de connexion, entrez vos identifiants :
   - **Email** : Votre adresse email professionnelle
   - **Mot de passe** : Votre mot de passe personnel

3. Cliquez sur **Se connecter**

**Compte de démonstration :**
- Email : `admin@planning.fr`
- Mot de passe : `admin123`

### Déconnexion

Pour vous déconnecter, cliquez sur le bouton **Déconnexion** en haut à droite de l'écran.

## Navigation

L'application est organisée en plusieurs sections accessibles via le menu de navigation à gauche :

- **Tableau de bord** : Vue d'ensemble et statistiques
- **Gestion des agents** : Consulter et gérer les contrôleurs
- **Gestion des absences** : Enregistrer et suivre les absences
- **Planning du mois** : Consulter et générer les plannings
- **Historique** : Voir l'historique des modifications
- **Paramètres** : Configuration et informations

## Tableau de Bord

Le tableau de bord affiche :

- **Nombre d'agents actifs** : Total des contrôleurs disponibles
- **Absences du mois** : Nombre d'absences en cours ou prévues
- **Taux de couverture** : Pourcentage de postes couverts
- **État du planning actuel** : Statut du planning du mois en cours
- **Alertes** : Notifications importantes

## Gestion des Agents

### Consulter les agents

1. Cliquez sur **Gestion des agents** dans le menu
2. La liste des agents s'affiche avec leurs informations :
   - Nom et prénom
   - Email
   - Qualifications (T, R, I)
   - Statut (Actif/Inactif)

### Rechercher un agent

Utilisez la barre de recherche en haut de la liste pour filtrer les agents par nom, prénom ou email.

### Filtrer les agents

Utilisez les boutons de filtre pour afficher :
- **Tous** : Tous les agents
- **Actifs** : Uniquement les agents actifs
- **Inactifs** : Uniquement les agents désactivés

### Ajouter un agent (Administrateur uniquement)

1. Cliquez sur le bouton **Nouvel agent**
2. Remplissez le formulaire :
   - **Nom** : Nom de famille
   - **Prénom** : Prénom
   - **Email** : Adresse email unique
   - **Mot de passe** : Mot de passe de connexion (minimum 6 caractères)
   - **Qualifications** : Sélectionnez T, R et/ou I
3. Cliquez sur **Enregistrer**

**Qualifications :**
- **T** : Tour de contrôle
- **R** : Approche (Radar)
- **I** : En route (Information)

### Modifier un agent (Administrateur uniquement)

1. Cliquez sur l'icône **crayon** à côté de l'agent
2. Modifiez les informations souhaitées
3. Cliquez sur **Enregistrer**

### Désactiver un agent (Administrateur uniquement)

1. Cliquez sur l'icône **corbeille** à côté de l'agent
2. Confirmez la désactivation

**Note :** La désactivation ne supprime pas l'agent, elle le rend inactif.

## Gestion des Absences

### Consulter les absences

1. Cliquez sur **Gestion des absences** dans le menu
2. La liste des absences s'affiche avec :
   - Agent concerné
   - Type d'absence
   - Dates de début et fin
   - Motif

### Filtrer les absences

- **Recherche** : Filtrez par nom d'agent
- **Type d'absence** : Sélectionnez le type dans la liste déroulante
  - Congé
  - Stage
  - Formation
  - Maladie

### Ajouter une absence

1. Cliquez sur le bouton **Nouvelle absence**
2. Remplissez le formulaire :
   - **Agent** : Sélectionnez l'agent concerné
   - **Type d'absence** : Choisissez le type
   - **Date de début** : Date de début de l'absence
   - **Date de fin** : Date de fin de l'absence
   - **Motif** : Description optionnelle
3. Cliquez sur **Enregistrer**

**Important :** La date de fin doit être postérieure ou égale à la date de début.

### Modifier une absence

1. Cliquez sur l'icône **crayon** à côté de l'absence
2. Modifiez les informations
3. Cliquez sur **Enregistrer**

### Supprimer une absence

1. Cliquez sur l'icône **corbeille** à côté de l'absence
2. Confirmez la suppression

## Planning Mensuel

### Consulter un planning

1. Cliquez sur **Planning du mois** dans le menu
2. Le planning du mois en cours s'affiche

### Naviguer entre les mois

Utilisez les flèches **← →** pour passer d'un mois à l'autre.

### Comprendre le planning

Le planning est organisé sous forme de tableau :

- **Colonnes** : Les trois quarts de la journée
  - Matin (06h00-12h30)
  - Après-midi (12h30-18h30)
  - Nuit (18h30-06h00)

- **Lignes** : Les jours du mois

Chaque cellule contient les affectations avec :
- **Position** (T, R ou I)
- **Nom de l'agent**

**Code couleur :**
- 🔵 Bleu : Tour de contrôle (T)
- 🟢 Vert : Approche (R)
- 🟣 Violet : En route (I)
- 🟠 Bordure orange : Modification manuelle

### Générer un planning (Administrateur uniquement)

1. Sélectionnez le mois souhaité
2. Cliquez sur **Générer planning**
3. Attendez la fin de la génération
4. Le planning s'affiche automatiquement

**Avertissement :** Si un planning existe déjà, il sera écrasé.

### Exporter le planning

#### Export Excel
1. Cliquez sur le bouton **Excel**
2. Le fichier `.xlsx` se télécharge automatiquement

#### Export PDF
1. Cliquez sur le bouton **PDF**
2. Le fichier `.pdf` se télécharge automatiquement

Les exports incluent :
- Tous les jours du mois
- Toutes les affectations
- La légende des qualifications

## Historique

### Consulter l'historique

1. Cliquez sur **Historique** dans le menu
2. La liste des plannings s'affiche à gauche
3. Cliquez sur un planning pour voir ses modifications

### Comprendre l'historique

Pour chaque modification, vous verrez :
- **Action effectuée** : Type de modification
- **Utilisateur** : Qui a effectué la modification
- **Date et heure** : Quand la modification a été faite
- **Détails** : Informations supplémentaires (JSON)

## Paramètres

La page paramètres affiche :

- **Profil utilisateur** : Vos informations personnelles
- **Informations système** : Version de l'application
- **Règles de génération** : Règles métier des plannings
  - Effectifs requis par quart
  - Règles de rotation
  - Qualifications

## Règles de Génération Automatique

### Effectifs Requis

| Quart | Tour (T) | Approche (R) | En route (I) |
|-------|----------|--------------|--------------|
| Matin | 2 | 2 | 3 |
| Après-midi | 2 | 2 | 3 |
| Nuit | 2 | 2 | **4** |

### Règles de Rotation

1. **Schéma normal**
   - Après-midi (Jour J)
   - → Matin (Jour J+1)
   - → Nuit (Jour J+1 ou J+2)

2. **Après un quart de nuit**
   - 2 jours de repos **obligatoires**

3. **Reprise après repos**
   - Toujours commencer par un après-midi
   - Après 5 jours de repos minimum

4. **Nuit isolée**
   - Possible en cas de manque d'effectif
   - Suivie de 2 jours de repos

### Contraintes Respectées

- Un agent ne peut avoir qu'une seule affectation par quart
- La qualification de l'agent doit correspondre à la position
- Les absences sont automatiquement prises en compte
- La continuité avec le mois précédent est assurée

## Bonnes Pratiques

### Pour les Administrateurs

1. **Enregistrez les absences dès qu'elles sont connues**
   - Permet une génération plus précise
   - Évite les conflits

2. **Générez le planning en fin de mois**
   - Pour le mois suivant
   - Après avoir saisi toutes les absences prévisibles

3. **Vérifiez le planning après génération**
   - Consultez les éventuels conflits
   - Effectuez les ajustements manuels si nécessaire

4. **Validez le planning**
   - Une fois vérifié et ajusté
   - Avant diffusion aux équipes

5. **Exportez régulièrement**
   - Pour archivage
   - Pour diffusion par email

### Pour tous les Utilisateurs

1. **Vérifiez régulièrement votre planning**
2. **Signalez rapidement les absences imprévues**
3. **Gardez vos informations à jour**

## Résolution de Problèmes

### Je ne peux pas me connecter

- Vérifiez votre email et mot de passe
- Assurez-vous que votre compte est actif
- Contactez un administrateur si nécessaire

### Le planning ne se génère pas

- Vérifiez qu'il y a suffisamment d'agents actifs
- Vérifiez que les agents ont les bonnes qualifications
- Consultez les éventuels conflits affichés
- Contactez le support technique

### Une absence n'apparaît pas dans le planning

- Vérifiez que l'absence est bien enregistrée
- Régénérez le planning après ajout d'absences
- L'absence doit être enregistrée avant la génération

### Je ne vois pas le bouton "Générer planning"

- Seuls les administrateurs peuvent générer des plannings
- Contactez un administrateur pour obtenir les droits

## Support

Pour toute question ou problème :

1. Consultez d'abord ce guide utilisateur
2. Consultez la documentation technique
3. Contactez votre administrateur système
4. En dernier recours, contactez le support technique

## Glossaire

- **ATC** : Air Traffic Control (Contrôle du trafic aérien)
- **Quart** : Période de service (matin, après-midi, nuit)
- **Affectation** : Attribution d'un agent à une position et un quart
- **Position** : Poste de travail (T, R ou I)
- **Qualification** : Compétence certifiée pour une position
- **Rotation** : Cycle de travail des agents

---

**Version**: 1.0.0  
**Dernière mise à jour**: Novembre 2025

Pour plus d'informations, consultez la documentation technique.

