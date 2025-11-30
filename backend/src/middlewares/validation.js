import { validationResult } from 'express-validator';

/**
 * Middleware pour gérer les erreurs de validation
 */
export const gererErreursValidation = (req, res, next) => {
    const erreurs = validationResult(req);
    
    if (!erreurs.isEmpty()) {
        return res.status(400).json({ 
            erreur: 'Erreurs de validation',
            details: erreurs.array().map(err => ({
                champ: err.path || err.param,
                message: err.msg
            }))
        });
    }
    
    next();
};

/**
 * Valide qu'une date est au format YYYY-MM-DD
 */
export const validerFormatDate = (dateStr) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    
    const date = new Date(dateStr);
    return date instanceof Date && !isNaN(date);
};

/**
 * Valide que les qualifications sont valides (T, R, I)
 */
export const validerQualifications = (qualifications) => {
    if (!Array.isArray(qualifications)) return false;
    if (qualifications.length === 0) return false;
    
    const qualificationsValides = ['T', 'R', 'I'];
    return qualifications.every(q => qualificationsValides.includes(q));
};

/**
 * Valide qu'un quart est valide
 */
export const validerQuart = (quart) => {
    const quartsValides = ['matin', 'apres_midi', 'nuit'];
    return quartsValides.includes(quart);
};

/**
 * Valide qu'une position est valide
 */
export const validerPosition = (position) => {
    const positionsValides = ['T', 'R', 'I'];
    return positionsValides.includes(position);
};

/**
 * Valide un type d'absence
 */
export const validerTypeAbsence = (type) => {
    const typesValides = ['conge', 'stage', 'formation', 'maladie'];
    return typesValides.includes(type);
};

