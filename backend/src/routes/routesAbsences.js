import express from 'express';
import { body, param, query } from 'express-validator';
import { gererErreursValidation } from '../middlewares/validation.js';
import { verifierToken, verifierAdmin } from '../middlewares/authentification.js';
import * as controleurAbsences from '../controleurs/controleurAbsences.js';

const routeur = express.Router();

// Toutes les routes nécessitent une authentification
routeur.use(verifierToken);

/**
 * GET /api/absences
 * Récupérer toutes les absences avec filtres optionnels
 */
routeur.get(
    '/',
    [
        query('idAgent').optional().isInt().withMessage('ID agent invalide'),
        query('typeAbsence').optional().isIn(['conge', 'stage', 'formation', 'maladie']).withMessage('Type d\'absence invalide'),
        query('dateDebut').optional().isDate().withMessage('Date de début invalide'),
        query('dateFin').optional().isDate().withMessage('Date de fin invalide'),
        gererErreursValidation
    ],
    controleurAbsences.obtenirToutesLesAbsences
);

/**
 * GET /api/absences/agent/:id
 * Récupérer les absences d'un agent spécifique
 */
routeur.get(
    '/agent/:id',
    [
        param('id').isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurAbsences.obtenirAbsencesParAgent
);

/**
 * GET /api/absences/:id
 * Récupérer une absence spécifique
 */
routeur.get(
    '/:id',
    [
        param('id').isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurAbsences.obtenirAbsenceParId
);

/**
 * POST /api/absences
 * Ajouter une nouvelle absence
 */
routeur.post(
    '/',
    [
        body('idAgent').isInt().withMessage('ID agent requis'),
        body('typeAbsence').isIn(['conge', 'stage', 'formation', 'maladie']).withMessage('Type d\'absence invalide'),
        body('dateDebut').isDate().withMessage('Date de début invalide'),
        body('dateFin').isDate().withMessage('Date de fin invalide'),
        body('motif').optional().trim(),
        gererErreursValidation
    ],
    controleurAbsences.ajouterAbsence
);

/**
 * POST /api/absences/importer
 * Importer des absences depuis un fichier CSV
 */
routeur.post(
    '/importer',
    verifierAdmin,
    controleurAbsences.importerAbsences
);

/**
 * PUT /api/absences/:id
 * Modifier une absence
 */
routeur.put(
    '/:id',
    [
        param('id').isInt().withMessage('ID invalide'),
        body('typeAbsence').optional().isIn(['conge', 'stage', 'formation', 'maladie']).withMessage('Type d\'absence invalide'),
        body('dateDebut').optional().isDate().withMessage('Date de début invalide'),
        body('dateFin').optional().isDate().withMessage('Date de fin invalide'),
        body('motif').optional().trim(),
        gererErreursValidation
    ],
    controleurAbsences.modifierAbsence
);

/**
 * DELETE /api/absences/:id
 * Supprimer une absence
 */
routeur.delete(
    '/:id',
    [
        param('id').isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurAbsences.supprimerAbsence
);

export default routeur;

