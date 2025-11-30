import express from 'express';
import { body, param, query } from 'express-validator';
import { gererErreursValidation } from '../middlewares/validation.js';
import { verifierToken, verifierAdmin } from '../middlewares/authentification.js';
import * as controleurPlannings from '../controleurs/controleurPlannings.js';

const routeur = express.Router();

// Toutes les routes nécessitent une authentification
routeur.use(verifierToken);

// Middleware de débogage pour voir quelles routes sont appelées (optionnel, peut être désactivé en production)
if (process.env.NODE_ENV === 'development') {
    routeur.use((req, res, next) => {
        console.log(`[ROUTE DEBUG] ${req.method} ${req.originalUrl} - Path: ${req.path} - Params:`, req.params);
        next();
    });
}

/**
 * GET /api/plannings/liste/tous
 * Récupérer la liste de tous les plannings
 * IMPORTANT: Cette route doit être définie AVANT les routes avec paramètres
 */
routeur.get('/liste/tous', controleurPlannings.obtenirTousLesPlannings);

/**
 * GET /api/plannings/historique/:id
 * Récupérer l'historique des modifications d'un planning
 * IMPORTANT: Cette route doit être définie AVANT les routes avec paramètres génériques
 */
routeur.get(
    '/historique/:id',
    [
        param('id').toInt().isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurPlannings.obtenirHistorique
);

/**
 * POST /api/plannings/generer
 * Générer un planning automatiquement
 */
routeur.post(
    '/generer',
    verifierAdmin,
    [
        body('mois').toInt().isInt({ min: 1, max: 12 }).withMessage('Mois invalide'),
        body('annee').toInt().isInt({ min: 2020, max: 2100 }).withMessage('Année invalide'),
        body('continuerDuPrecedent').optional().isBoolean().withMessage('continuerDuPrecedent doit être un booléen'),
        gererErreursValidation
    ],
    controleurPlannings.genererPlanningComplet
);

/**
 * POST /api/plannings/creer
 * Créer un planning vide (sans affectations) pour remplissage manuel
 */
routeur.post(
    '/creer',
    verifierAdmin,
    [
        body('mois').toInt().isInt({ min: 1, max: 12 }).withMessage('Mois invalide'),
        body('annee').toInt().isInt({ min: 2020, max: 2100 }).withMessage('Année invalide'),
        gererErreursValidation
    ],
    controleurPlannings.creerPlanningVide
);

/**
 * GET /api/plannings/:mois/:annee
 * Récupérer un planning spécifique par mois et année
 * IMPORTANT: Cette route doit être définie AVANT /:id pour éviter les conflits
 */
routeur.get(
    '/:mois/:annee',
    (req, res, next) => {
        // Validation manuelle pour éviter les problèmes avec express-validator
        const mois = parseInt(req.params.mois, 10);
        const annee = parseInt(req.params.annee, 10);
        
        if (isNaN(mois) || mois < 1 || mois > 12) {
            return res.status(400).json({
                erreur: 'Mois invalide',
                details: [{ champ: 'mois', message: 'Le mois doit être entre 1 et 12' }]
            });
        }
        
        if (isNaN(annee) || annee < 2020 || annee > 2100) {
            return res.status(400).json({
                erreur: 'Année invalide',
                details: [{ champ: 'annee', message: 'L\'année doit être entre 2020 et 2100' }]
            });
        }
        
        // Ajouter les valeurs converties aux params pour le contrôleur
        req.params.mois = mois;
        req.params.annee = annee;
        
        next();
    },
    controleurPlannings.obtenirPlanning
);

/**
 * GET /api/plannings/:id
 * Récupérer un planning par son ID
 * Cette route doit être définie EN DERNIER car elle matche tout
 */
routeur.get(
    '/:id',
    [
        param('id').toInt().isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurPlannings.obtenirPlanningParId
);

/**
 * PUT /api/plannings/:id/affectation/:idAffectation
 * Modifier une affectation spécifique
 */
routeur.put(
    '/:id/affectation/:idAffectation',
    verifierAdmin,
    [
        param('id').toInt().isInt().withMessage('ID planning invalide'),
        param('idAffectation').toInt().isInt().withMessage('ID affectation invalide'),
        body('idAgent').optional().toInt().isInt().withMessage('ID agent invalide'),
        body('position').optional().isIn(['T', 'R', 'I']).withMessage('Position invalide'),
        gererErreursValidation
    ],
    controleurPlannings.modifierAffectation
);

/**
 * POST /api/plannings/:id/affectation
 * Ajouter une nouvelle affectation
 */
routeur.post(
    '/:id/affectation',
    verifierAdmin,
    [
        param('id').toInt().isInt().withMessage('ID planning invalide'),
        body('idAgent').toInt().isInt().withMessage('ID agent requis'),
        body('dateService').isDate().withMessage('Date de service invalide'),
        body('quart').isIn(['matin', 'apres_midi', 'nuit']).withMessage('Quart invalide'),
        body('position').isIn(['T', 'R', 'I']).withMessage('Position invalide'),
        gererErreursValidation
    ],
    controleurPlannings.ajouterAffectation
);

/**
 * DELETE /api/plannings/:id/affectation/:idAffectation
 * Supprimer une affectation
 */
routeur.delete(
    '/:id/affectation/:idAffectation',
    verifierAdmin,
    [
        param('id').toInt().isInt().withMessage('ID planning invalide'),
        param('idAffectation').toInt().isInt().withMessage('ID affectation invalide'),
        gererErreursValidation
    ],
    controleurPlannings.supprimerAffectation
);

/**
 * POST /api/plannings/:id/regenerer
 * Régénérer le planning à partir d'une date
 */
routeur.post(
    '/:id/regenerer',
    verifierAdmin,
    [
        param('id').toInt().isInt().withMessage('ID invalide'),
        body('dateDebut').isDate().withMessage('Date de début invalide'),
        gererErreursValidation
    ],
    controleurPlannings.regenererPlanning
);

/**
 * PUT /api/plannings/:id/valider
 * Valider un planning
 */
routeur.put(
    '/:id/valider',
    verifierAdmin,
    [
        param('id').toInt().isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurPlannings.validerPlanning
);

export default routeur;

