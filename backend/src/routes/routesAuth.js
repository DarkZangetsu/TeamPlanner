import express from 'express';
import { body } from 'express-validator';
import { gererErreursValidation } from '../middlewares/validation.js';
import { verifierToken } from '../middlewares/authentification.js';
import * as controleurAuth from '../controleurs/controleurAuth.js';

const routeur = express.Router();

/**
 * POST /api/auth/connexion
 * Connexion d'un utilisateur
 */
routeur.post(
    '/connexion',
    [
        body('email').isEmail().withMessage('Email invalide'),
        body('motDePasse').notEmpty().withMessage('Mot de passe requis'),
        gererErreursValidation
    ],
    controleurAuth.connexion
);

/**
 * POST /api/auth/deconnexion
 * Déconnexion d'un utilisateur
 */
routeur.post('/deconnexion', verifierToken, controleurAuth.deconnexion);

/**
 * GET /api/auth/verifier
 * Vérifier la validité du token
 */
routeur.get('/verifier', verifierToken, controleurAuth.verifierSession);

/**
 * GET /api/auth/profil
 * Récupérer le profil de l'utilisateur connecté
 */
routeur.get('/profil', verifierToken, controleurAuth.obtenirProfil);

/**
 * PUT /api/auth/profil
 * Modifier le profil de l'utilisateur connecté
 */
routeur.put(
    '/profil',
    verifierToken,
    [
        body('nom').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
        body('prenom').optional().trim().notEmpty().withMessage('Le prénom ne peut pas être vide'),
        body('email').optional().isEmail().withMessage('Email invalide'),
        body('photoProfil').optional().isString().withMessage('Photo de profil invalide'),
        gererErreursValidation
    ],
    controleurAuth.modifierProfil
);

/**
 * PUT /api/auth/mot-de-passe
 * Modifier le mot de passe de l'utilisateur connecté
 */
routeur.put(
    '/mot-de-passe',
    verifierToken,
    [
        body('motDePasseActuel').notEmpty().withMessage('Le mot de passe actuel est requis'),
        body('nouveauMotDePasse').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères'),
        gererErreursValidation
    ],
    controleurAuth.modifierMotDePasse
);

export default routeur;

