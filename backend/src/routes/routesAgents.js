import express from 'express';
import { body, param, query } from 'express-validator';
import { gererErreursValidation } from '../middlewares/validation.js';
import { verifierToken, verifierAdmin } from '../middlewares/authentification.js';
import * as controleurAgents from '../controleurs/controleurAgents.js';

const routeur = express.Router();

// Toutes les routes nécessitent une authentification
routeur.use(verifierToken);

/**
 * GET /api/agents
 * Récupérer tous les agents avec filtres optionnels
 */
routeur.get(
    '/',
    [
        query('actif').optional().isBoolean().withMessage('actif doit être un booléen'),
        query('qualification').optional().isIn(['T', 'R', 'I']).withMessage('Qualification invalide'),
        gererErreursValidation
    ],
    controleurAgents.obtenirTousLesAgents
);

/**
 * GET /api/agents/disponibles
 * Récupérer les agents disponibles pour une période donnée
 */
routeur.get(
    '/disponibles',
    [
        query('dateDebut').notEmpty().withMessage('Date de début requise'),
        query('dateFin').notEmpty().withMessage('Date de fin requise'),
        query('qualification').optional().isIn(['T', 'R', 'I']).withMessage('Qualification invalide'),
        gererErreursValidation
    ],
    controleurAgents.obtenirAgentsDisponibles
);

/**
 * GET /api/agents/disponibles/affectation
 * Récupérer les agents disponibles pour une affectation spécifique (date/quart/position)
 */
routeur.get(
    '/disponibles/affectation',
    [
        query('dateService').notEmpty().withMessage('Date de service requise'),
        query('position').isIn(['T', 'R', 'I']).withMessage('Position invalide'),
        query('quart').optional().isIn(['matin', 'apres_midi', 'nuit']).withMessage('Quart invalide'),
        query('idPlanning').optional().isInt().withMessage('ID planning invalide'),
        gererErreursValidation
    ],
    controleurAgents.obtenirAgentsDisponiblesPourAffectation
);

/**
 * GET /api/agents/:id
 * Récupérer un agent spécifique
 */
routeur.get(
    '/:id',
    [
        param('id').isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurAgents.obtenirAgentParId
);

/**
 * POST /api/agents
 * Ajouter un nouvel agent (administrateur uniquement)
 */
routeur.post(
    '/',
    verifierAdmin,
    [
        body('nom').trim().notEmpty().withMessage('Nom requis'),
        body('prenom').trim().notEmpty().withMessage('Prénom requis'),
        body('email').isEmail().withMessage('Email invalide'),
        body('qualifications').isArray({ min: 1 }).withMessage('Au moins une qualification requise'),
        body('qualifications.*').isIn(['T', 'R', 'I']).withMessage('Qualification invalide'),
        body('motDePasse').optional().isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
        gererErreursValidation
    ],
    controleurAgents.ajouterAgent
);

/**
 * PUT /api/agents/:id
 * Modifier un agent (administrateur uniquement)
 */
routeur.put(
    '/:id',
    verifierAdmin,
    [
        param('id').isInt().withMessage('ID invalide'),
        body('nom').optional().trim().notEmpty().withMessage('Nom ne peut pas être vide'),
        body('prenom').optional().trim().notEmpty().withMessage('Prénom ne peut pas être vide'),
        body('email').optional().isEmail().withMessage('Email invalide'),
        body('qualifications').optional().isArray({ min: 1 }).withMessage('Au moins une qualification requise'),
        body('qualifications.*').optional().isIn(['T', 'R', 'I']).withMessage('Qualification invalide'),
        body('actif').optional().isBoolean().withMessage('actif doit être un booléen'),
        gererErreursValidation
    ],
    controleurAgents.modifierAgent
);

/**
 * DELETE /api/agents/:id
 * Désactiver un agent (administrateur uniquement)
 */
routeur.delete(
    '/:id',
    verifierAdmin,
    [
        param('id').isInt().withMessage('ID invalide'),
        gererErreursValidation
    ],
    controleurAgents.supprimerAgent
);

export default routeur;

