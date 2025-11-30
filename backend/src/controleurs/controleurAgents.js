import bcrypt from 'bcrypt';
import { requete } from '../config/baseDeDonnees.js';

/**
 * Obtenir tous les agents avec filtres optionnels
 */
export const obtenirTousLesAgents = async (req, res) => {
    try {
        const { actif, qualification } = req.query;
        
        let sql = 'SELECT id_agent, nom, prenom, email, qualifications, actif, role, date_creation FROM agents WHERE 1=1';
        const params = [];
        let paramIndex = 1;

        if (actif !== undefined) {
            sql += ` AND actif = $${paramIndex}`;
            params.push(actif === 'true');
            paramIndex++;
        }

        if (qualification) {
            sql += ` AND $${paramIndex} = ANY(qualifications)`;
            params.push(qualification);
            paramIndex++;
        }

        sql += ' ORDER BY nom, prenom';

        const resultat = await requete(sql, params);

        res.json({
            total: resultat.rowCount,
            agents: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des agents:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des agents' 
        });
    }
};

/**
 * Obtenir les agents disponibles pour une période
 */
export const obtenirAgentsDisponibles = async (req, res) => {
    try {
        const { dateDebut, dateFin, qualification } = req.query;

        let sql = `
            SELECT DISTINCT a.id_agent, a.nom, a.prenom, a.qualifications
            FROM agents a
            WHERE a.actif = TRUE
            AND a.id_agent NOT IN (
                SELECT DISTINCT abs.id_agent
                FROM absences abs
                WHERE (abs.date_debut <= $2 AND abs.date_fin >= $1)
            )
        `;

        const params = [dateDebut, dateFin];

        if (qualification) {
            sql += ` AND $3 = ANY(a.qualifications)`;
            params.push(qualification);
        }

        sql += ' ORDER BY a.nom, a.prenom';

        const resultat = await requete(sql, params);

        res.json({
            total: resultat.rowCount,
            agents: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des agents disponibles:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des agents disponibles' 
        });
    }
};

/**
 * Obtenir les agents disponibles pour une date, quart et position spécifiques
 */
export const obtenirAgentsDisponiblesPourAffectation = async (req, res) => {
    try {
        const { dateService, quart, position, idPlanning } = req.query;

        if (!dateService || !position) {
            return res.status(400).json({
                erreur: 'Date de service et position requises'
            });
        }

        // Construire la requête pour obtenir les agents disponibles
        let sql = `
            SELECT DISTINCT a.id_agent, a.nom, a.prenom, a.qualifications
            FROM agents a
            WHERE a.actif = TRUE
            AND $1 = ANY(a.qualifications)
            AND a.id_agent NOT IN (
                SELECT DISTINCT abs.id_agent
                FROM absences abs
                WHERE abs.date_debut <= $2::date AND abs.date_fin >= $2::date
            )
        `;

        const params = [position, dateService];

        // Exclure les agents déjà affectés ce jour-là (pour n'importe quel quart)
        if (idPlanning) {
            sql += `
                AND a.id_agent NOT IN (
                    SELECT DISTINCT aff.id_agent
                    FROM affectations aff
                    WHERE aff.id_planning = $3
                    AND aff.date_service = $2::date
                )
            `;
            params.push(idPlanning);
        }

        sql += ' ORDER BY a.nom, a.prenom';

        const resultat = await requete(sql, params);

        res.json({
            total: resultat.rowCount,
            agents: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des agents disponibles pour affectation:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des agents disponibles' 
        });
    }
};

/**
 * Obtenir un agent par son ID
 */
export const obtenirAgentParId = async (req, res) => {
    try {
        const { id } = req.params;

        const resultat = await requete(
            'SELECT id_agent, nom, prenom, email, qualifications, actif, role, date_creation FROM agents WHERE id_agent = $1',
            [id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Agent non trouvé' 
            });
        }

        res.json(resultat.rows[0]);

    } catch (erreur) {
        console.error('Erreur lors de la récupération de l\'agent:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération de l\'agent' 
        });
    }
};

/**
 * Ajouter un nouvel agent
 */
export const ajouterAgent = async (req, res) => {
    try {
        const { nom, prenom, email, qualifications, motDePasse, role } = req.body;

        // Vérifier si l'email existe déjà
        const emailExiste = await requete(
            'SELECT id_agent FROM agents WHERE email = $1',
            [email]
        );

        if (emailExiste.rows.length > 0) {
            return res.status(400).json({ 
                erreur: 'Cet email est déjà utilisé' 
            });
        }

        // Hasher le mot de passe si fourni
        let motDePasseHash = null;
        if (motDePasse) {
            motDePasseHash = await bcrypt.hash(motDePasse, 10);
        }

        const resultat = await requete(
            `INSERT INTO agents (nom, prenom, email, mot_de_passe, qualifications, role)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id_agent, nom, prenom, email, qualifications, actif, role, date_creation`,
            [nom, prenom, email, motDePasseHash, qualifications, role || 'utilisateur']
        );

        res.status(201).json({
            message: 'Agent ajouté avec succès',
            agent: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de l\'ajout de l\'agent:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de l\'ajout de l\'agent' 
        });
    }
};

/**
 * Modifier un agent
 */
export const modifierAgent = async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, prenom, email, qualifications, actif, role } = req.body;

        // Vérifier si l'agent existe
        const agentExiste = await requete(
            'SELECT id_agent FROM agents WHERE id_agent = $1',
            [id]
        );

        if (agentExiste.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Agent non trouvé' 
            });
        }

        // Construire la requête de mise à jour dynamiquement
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
            // Vérifier si l'email n'est pas déjà utilisé par un autre agent
            const emailExiste = await requete(
                'SELECT id_agent FROM agents WHERE email = $1 AND id_agent != $2',
                [email, id]
            );
            if (emailExiste.rows.length > 0) {
                return res.status(400).json({ 
                    erreur: 'Cet email est déjà utilisé' 
                });
            }
            champsAModifier.push(`email = $${paramIndex}`);
            valeurs.push(email);
            paramIndex++;
        }
        if (qualifications !== undefined) {
            champsAModifier.push(`qualifications = $${paramIndex}`);
            valeurs.push(qualifications);
            paramIndex++;
        }
        if (actif !== undefined) {
            champsAModifier.push(`actif = $${paramIndex}`);
            valeurs.push(actif);
            paramIndex++;
        }
        if (role !== undefined) {
            champsAModifier.push(`role = $${paramIndex}`);
            valeurs.push(role);
            paramIndex++;
        }

        if (champsAModifier.length === 0) {
            return res.status(400).json({ 
                erreur: 'Aucune modification fournie' 
            });
        }

        valeurs.push(id);
        const sql = `
            UPDATE agents 
            SET ${champsAModifier.join(', ')}
            WHERE id_agent = $${paramIndex}
            RETURNING id_agent, nom, prenom, email, qualifications, actif, role, date_modification
        `;

        const resultat = await requete(sql, valeurs);

        res.json({
            message: 'Agent modifié avec succès',
            agent: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la modification de l\'agent:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la modification de l\'agent' 
        });
    }
};

/**
 * Supprimer (désactiver) un agent
 */
export const supprimerAgent = async (req, res) => {
    try {
        const { id } = req.params;

        // Désactiver l'agent au lieu de le supprimer
        const resultat = await requete(
            'UPDATE agents SET actif = FALSE WHERE id_agent = $1 RETURNING id_agent, nom, prenom',
            [id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Agent non trouvé' 
            });
        }

        res.json({
            message: 'Agent désactivé avec succès',
            agent: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la suppression de l\'agent:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la suppression de l\'agent' 
        });
    }
};

