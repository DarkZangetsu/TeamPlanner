import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { requete } from '../config/baseDeDonnees.js';

/**
 * Connexion d'un utilisateur
 */
export const connexion = async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        // Vérifier si l'utilisateur existe
        const resultat = await requete(
            'SELECT id_agent, nom, prenom, email, mot_de_passe, role, actif, photo_profil FROM agents WHERE email = $1',
            [email]
        );

        if (resultat.rows.length === 0) {
            return res.status(401).json({ 
                erreur: 'Email ou mot de passe incorrect' 
            });
        }

        const utilisateur = resultat.rows[0];

        // Vérifier si le compte est actif
        if (!utilisateur.actif) {
            return res.status(403).json({ 
                erreur: 'Compte désactivé' 
            });
        }

        // Vérifier le mot de passe
        const motDePasseValide = await bcrypt.compare(motDePasse, utilisateur.mot_de_passe);
        
        if (!motDePasseValide) {
            return res.status(401).json({ 
                erreur: 'Email ou mot de passe incorrect' 
            });
        }

        // Créer le token JWT
        const token = jwt.sign(
            {
                id: utilisateur.id_agent,
                email: utilisateur.email,
                role: utilisateur.role
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        // Retourner le token et les informations de l'utilisateur
        res.json({
            message: 'Connexion réussie',
            token,
            utilisateur: {
                id: utilisateur.id_agent,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                role: utilisateur.role,
                photo_profil: utilisateur.photo_profil
            }
        });

    } catch (erreur) {
        console.error('Erreur lors de la connexion:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la connexion' 
        });
    }
};

/**
 * Déconnexion d'un utilisateur
 */
export const deconnexion = async (req, res) => {
    // Avec JWT, la déconnexion est gérée côté client
    // Le token doit être supprimé du localStorage/sessionStorage
    res.json({ 
        message: 'Déconnexion réussie' 
    });
};

/**
 * Vérifier la validité de la session
 */
export const verifierSession = async (req, res) => {
    // Si le middleware verifierToken a réussi, la session est valide
    res.json({ 
        valide: true,
        utilisateur: req.utilisateur
    });
};

/**
 * Obtenir le profil de l'utilisateur connecté
 */
export const obtenirProfil = async (req, res) => {
    try {
        const resultat = await requete(
            `SELECT id_agent, nom, prenom, email, qualifications, role, actif, date_creation, photo_profil
             FROM agents WHERE id_agent = $1`,
            [req.utilisateur.id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Utilisateur non trouvé' 
            });
        }

        res.json(resultat.rows[0]);

    } catch (erreur) {
        console.error('Erreur lors de la récupération du profil:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération du profil' 
        });
    }
};

/**
 * Modifier le profil de l'utilisateur connecté
 */
export const modifierProfil = async (req, res) => {
    try {
        const { nom, prenom, email, photoProfil } = req.body;
        const idAgent = req.utilisateur.id;

        // Vérifier si l'email existe déjà pour un autre utilisateur
        if (email) {
            const emailExiste = await requete(
                'SELECT id_agent FROM agents WHERE email = $1 AND id_agent != $2',
                [email, idAgent]
            );

            if (emailExiste.rows.length > 0) {
                return res.status(400).json({ 
                    erreur: 'Cet email est déjà utilisé par un autre utilisateur' 
                });
            }
        }

        // Construire la requête de mise à jour
        const champsAModifier = [];
        const valeurs = [];
        let paramIndex = 1;

        if (nom !== undefined) {
            champsAModifier.push(`nom = $${paramIndex}`);
            valeurs.push(nom);
            paramIndex++;
        }

        if (prenom !== undefined) {
            champsAModifier.push(`prenom = $${paramIndex}`);
            valeurs.push(prenom);
            paramIndex++;
        }

        if (email !== undefined) {
            champsAModifier.push(`email = $${paramIndex}`);
            valeurs.push(email);
            paramIndex++;
        }

        if (photoProfil !== undefined) {
            champsAModifier.push(`photo_profil = $${paramIndex}`);
            valeurs.push(photoProfil);
            paramIndex++;
        }

        if (champsAModifier.length === 0) {
            return res.status(400).json({ 
                erreur: 'Aucun champ à modifier' 
            });
        }

        valeurs.push(idAgent);

        const sql = `
            UPDATE agents 
            SET ${champsAModifier.join(', ')}
            WHERE id_agent = $${paramIndex}
            RETURNING id_agent, nom, prenom, email, qualifications, role, actif, date_creation, photo_profil
        `;

        const resultat = await requete(sql, valeurs);

        res.json({
            message: 'Profil modifié avec succès',
            utilisateur: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la modification du profil:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la modification du profil',
            details: erreur.message
        });
    }
};

/**
 * Modifier le mot de passe de l'utilisateur connecté
 */
export const modifierMotDePasse = async (req, res) => {
    try {
        const { motDePasseActuel, nouveauMotDePasse } = req.body;
        const idAgent = req.utilisateur.id;

        if (!motDePasseActuel || !nouveauMotDePasse) {
            return res.status(400).json({ 
                erreur: 'Le mot de passe actuel et le nouveau mot de passe sont requis' 
            });
        }

        if (nouveauMotDePasse.length < 6) {
            return res.status(400).json({ 
                erreur: 'Le nouveau mot de passe doit contenir au moins 6 caractères' 
            });
        }

        // Récupérer le mot de passe actuel
        const resultat = await requete(
            'SELECT mot_de_passe FROM agents WHERE id_agent = $1',
            [idAgent]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Utilisateur non trouvé' 
            });
        }

        // Vérifier le mot de passe actuel
        const motDePasseValide = await bcrypt.compare(motDePasseActuel, resultat.rows[0].mot_de_passe);
        
        if (!motDePasseValide) {
            return res.status(401).json({ 
                erreur: 'Mot de passe actuel incorrect' 
            });
        }

        // Hasher le nouveau mot de passe
        const nouveauMotDePasseHash = await bcrypt.hash(nouveauMotDePasse, 10);

        // Mettre à jour le mot de passe
        await requete(
            'UPDATE agents SET mot_de_passe = $1 WHERE id_agent = $2',
            [nouveauMotDePasseHash, idAgent]
        );

        res.json({
            message: 'Mot de passe modifié avec succès'
        });

    } catch (erreur) {
        console.error('Erreur lors de la modification du mot de passe:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la modification du mot de passe',
            details: erreur.message
        });
    }
};

