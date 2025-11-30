import jwt from 'jsonwebtoken';

/**
 * Middleware de vérification du token JWT
 */
export const verifierToken = (req, res, next) => {
    try {
        // Récupérer le token depuis l'en-tête Authorization
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            if (process.env.NODE_ENV === 'development') {
                console.log(`[AUTH DEBUG] Token manquant pour ${req.method} ${req.path}`);
            }
            return res.status(401).json({ 
                erreur: 'Token d\'authentification manquant',
                code: 'TOKEN_MANQUANT'
            });
        }

        const token = authHeader.split(' ')[1];

        // Vérifier et décoder le token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Ajouter les informations de l'utilisateur à la requête
        req.utilisateur = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };

        next();
    } catch (erreur) {
        if (process.env.NODE_ENV === 'development') {
            console.log(`[AUTH DEBUG] Erreur d'authentification pour ${req.method} ${req.path}:`, erreur.name);
        }
        
        if (erreur.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                erreur: 'Token expiré',
                code: 'TOKEN_EXPIRE'
            });
        }
        if (erreur.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                erreur: 'Token invalide',
                code: 'TOKEN_INVALIDE'
            });
        }
        return res.status(500).json({ 
            erreur: 'Erreur d\'authentification' 
        });
    }
};

/**
 * Middleware de vérification du rôle administrateur
 */
export const verifierAdmin = (req, res, next) => {
    if (req.utilisateur && req.utilisateur.role === 'administrateur') {
        next();
    } else {
        res.status(403).json({ 
            erreur: 'Accès refusé. Droits administrateur requis.' 
        });
    }
};

/**
 * Middleware optionnel d'authentification (ne bloque pas si pas de token)
 */
export const authentificationOptionnelle = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.utilisateur = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role
            };
        }
    } catch (erreur) {
        // Ne rien faire, continuer sans utilisateur authentifié
    }
    next();
};

