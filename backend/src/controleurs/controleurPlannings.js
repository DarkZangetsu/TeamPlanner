import { requete, obtenirClient } from '../config/baseDeDonnees.js';
import { genererPlanning as genererPlanningService } from '../services/serviceGenerationPlanning.js';

/**
 * Générer un planning automatiquement
 */
export const genererPlanningComplet = async (req, res) => {
    const client = await obtenirClient();
    
    try {
        const mois = parseInt(req.body.mois, 10);
        const annee = parseInt(req.body.annee, 10);
        const continuerDuPrecedent = req.body.continuerDuPrecedent !== undefined ? req.body.continuerDuPrecedent : true;

        await client.query('BEGIN');

        // Vérifier si un planning existe déjà pour ce mois
        const planningExistant = await client.query(
            'SELECT id_planning FROM plannings WHERE mois = $1 AND annee = $2',
            [mois, annee]
        );

        let idPlanning;

        if (planningExistant.rows.length > 0) {
            // Supprimer les anciennes affectations
            idPlanning = planningExistant.rows[0].id_planning;
            await client.query(
                'DELETE FROM affectations WHERE id_planning = $1',
                [idPlanning]
            );
            await client.query(
                'UPDATE plannings SET statut = $1, date_modification = CURRENT_TIMESTAMP WHERE id_planning = $2',
                ['brouillon', idPlanning]
            );
        } else {
            // Créer un nouveau planning
            const nouveauPlanning = await client.query(
                'INSERT INTO plannings (mois, annee, statut) VALUES ($1, $2, $3) RETURNING id_planning',
                [mois, annee, 'brouillon']
            );
            idPlanning = nouveauPlanning.rows[0].id_planning;
        }

        // Générer les affectations
        const resultatGeneration = await genererPlanningService(mois, annee, continuerDuPrecedent);

        // Insérer les affectations dans la base de données
        for (const affectation of resultatGeneration.affectations) {
            await client.query(
                `INSERT INTO affectations 
                 (id_planning, id_agent, date_service, quart, position, horaire_debut, horaire_fin, modifie_manuellement)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [
                    idPlanning,
                    affectation.id_agent,
                    affectation.date_service,
                    affectation.quart,
                    affectation.position,
                    affectation.horaire_debut,
                    affectation.horaire_fin,
                    false
                ]
            );
        }

        // Enregistrer dans l'historique
        await client.query(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                idPlanning,
                'Génération automatique',
                req.utilisateur.email,
                JSON.stringify({
                    statistiques: resultatGeneration.statistiques,
                    nombreConflits: resultatGeneration.conflits.length
                })
            ]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Planning généré avec succès',
            idPlanning,
            statistiques: resultatGeneration.statistiques,
            conflits: resultatGeneration.conflits
        });

    } catch (erreur) {
        await client.query('ROLLBACK');
        console.error('Erreur lors de la génération du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la génération du planning',
            details: erreur.message
        });
    } finally {
        client.release();
    }
};

/**
 * Créer un planning vide (sans affectations)
 */
export const creerPlanningVide = async (req, res) => {
    const client = await obtenirClient();
    
    try {
        const mois = parseInt(req.body.mois, 10);
        const annee = parseInt(req.body.annee, 10);

        await client.query('BEGIN');

        // Vérifier si un planning existe déjà pour ce mois
        const planningExistant = await client.query(
            'SELECT id_planning FROM plannings WHERE mois = $1 AND annee = $2',
            [mois, annee]
        );

        let idPlanning;

        if (planningExistant.rows.length > 0) {
            // Si un planning existe, le réutiliser et supprimer les anciennes affectations
            idPlanning = planningExistant.rows[0].id_planning;
            await client.query(
                'DELETE FROM affectations WHERE id_planning = $1',
                [idPlanning]
            );
            await client.query(
                'UPDATE plannings SET statut = $1, date_modification = CURRENT_TIMESTAMP WHERE id_planning = $2',
                ['brouillon', idPlanning]
            );
        } else {
            // Créer un nouveau planning vide
            const nouveauPlanning = await client.query(
                'INSERT INTO plannings (mois, annee, statut) VALUES ($1, $2, $3) RETURNING id_planning',
                [mois, annee, 'brouillon']
            );
            idPlanning = nouveauPlanning.rows[0].id_planning;
        }

        // Enregistrer dans l'historique
        await client.query(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                idPlanning,
                'Création manuelle',
                req.utilisateur.email,
                JSON.stringify({ type: 'planning_vide' })
            ]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Planning créé avec succès',
            idPlanning,
            planning: {
                id_planning: idPlanning,
                mois,
                annee,
                statut: 'brouillon'
            }
        });

    } catch (erreur) {
        await client.query('ROLLBACK');
        console.error('Erreur lors de la création du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la création du planning',
            details: erreur.message
        });
    } finally {
        client.release();
    }
};

/**
 * Obtenir un planning par mois et année
 */
export const obtenirPlanning = async (req, res) => {
    try {
        // Les paramètres sont déjà convertis par le middleware de validation
        const mois = req.params.mois;
        const annee = req.params.annee;

        // Récupérer le planning
        const planning = await requete(
            'SELECT * FROM plannings WHERE mois = $1 AND annee = $2',
            [mois, annee]
        );

        if (planning.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Planning non trouvé' 
            });
        }

        const idPlanning = planning.rows[0].id_planning;

        // Récupérer les affectations avec les informations des agents
        const affectations = await requete(
            `SELECT 
                aff.id_affectation,
                aff.id_agent,
                ag.nom,
                ag.prenom,
                aff.date_service::text as date_service,
                aff.quart,
                aff.position,
                aff.horaire_debut,
                aff.horaire_fin,
                aff.modifie_manuellement
             FROM affectations aff
             JOIN agents ag ON aff.id_agent = ag.id_agent
             WHERE aff.id_planning = $1
             ORDER BY aff.date_service, 
                      CASE aff.quart 
                          WHEN 'matin' THEN 1 
                          WHEN 'apres_midi' THEN 2 
                          WHEN 'nuit' THEN 3 
                      END,
                      aff.position`,
            [idPlanning]
        );

        // Normaliser les dates au format YYYY-MM-DD
        const affectationsNormalisees = affectations.rows.map(aff => ({
            ...aff,
            date_service: aff.date_service ? aff.date_service.split('T')[0] : aff.date_service
        }));

        console.log(`[obtenirPlanning] Planning ${idPlanning}: ${affectationsNormalisees.length} affectations trouvées`);

        res.json({
            planning: planning.rows[0],
            affectations: affectationsNormalisees
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération du planning' 
        });
    }
};

/**
 * Obtenir un planning par son ID
 */
export const obtenirPlanningParId = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        const planning = await requete(
            'SELECT * FROM plannings WHERE id_planning = $1',
            [id]
        );

        if (planning.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Planning non trouvé' 
            });
        }

        const affectations = await requete(
            `SELECT 
                aff.id_affectation,
                aff.id_agent,
                ag.nom,
                ag.prenom,
                aff.date_service,
                aff.quart,
                aff.position,
                aff.horaire_debut,
                aff.horaire_fin,
                aff.modifie_manuellement
             FROM affectations aff
             JOIN agents ag ON aff.id_agent = ag.id_agent
             WHERE aff.id_planning = $1
             ORDER BY aff.date_service, aff.quart, aff.position`,
            [id]
        );

        res.json({
            planning: planning.rows[0],
            affectations: affectations.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération du planning' 
        });
    }
};

/**
 * Modifier une affectation spécifique
 */
export const modifierAffectation = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const idAffectation = parseInt(req.params.idAffectation, 10);
        const { idAgent, position } = req.body;

        // Vérifier que l'affectation appartient au planning
        const affectationExiste = await requete(
            'SELECT * FROM affectations WHERE id_affectation = $1 AND id_planning = $2',
            [idAffectation, id]
        );

        if (affectationExiste.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Affectation non trouvée' 
            });
        }

        const affectation = affectationExiste.rows[0];

        // Construire la requête de mise à jour
        const champsAModifier = [];
        const valeurs = [];
        let paramIndex = 1;

        if (idAgent !== undefined) {
            const idAgentInt = parseInt(idAgent, 10);
            // Vérifier que l'agent existe et possède la qualification
            const agent = await requete(
                'SELECT qualifications FROM agents WHERE id_agent = $1',
                [idAgentInt]
            );

            if (agent.rows.length === 0) {
                return res.status(404).json({ 
                    erreur: 'Agent non trouvé' 
                });
            }

            const positionAVerifier = position || affectation.position;
            if (!agent.rows[0].qualifications.includes(positionAVerifier)) {
                return res.status(400).json({ 
                    erreur: `L'agent n'a pas la qualification ${positionAVerifier}` 
                });
            }

            champsAModifier.push(`id_agent = $${paramIndex}`);
            valeurs.push(idAgentInt);
            paramIndex++;
        }

        if (position !== undefined) {
            champsAModifier.push(`position = $${paramIndex}`);
            valeurs.push(position);
            paramIndex++;
        }

        champsAModifier.push(`modifie_manuellement = $${paramIndex}`);
        valeurs.push(true);
        paramIndex++;

        valeurs.push(idAffectation);

        const sql = `
            UPDATE affectations 
            SET ${champsAModifier.join(', ')}
            WHERE id_affectation = $${paramIndex}
            RETURNING *
        `;

        const resultat = await requete(sql, valeurs);

        // Enregistrer dans l'historique
        await requete(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                id,
                'Modification d\'affectation',
                req.utilisateur.email,
                JSON.stringify({ affectationModifiee: resultat.rows[0] })
            ]
        );

        res.json({
            message: 'Affectation modifiée avec succès',
            affectation: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la modification de l\'affectation:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la modification de l\'affectation' 
        });
    }
};

/**
 * Ajouter une nouvelle affectation
 */
export const ajouterAffectation = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const idAgent = parseInt(req.body.idAgent, 10);
        const { dateService, quart, position } = req.body;

        // Vérifier que le planning existe
        const planningExiste = await requete(
            'SELECT * FROM plannings WHERE id_planning = $1',
            [id]
        );

        if (planningExiste.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Planning non trouvé' 
            });
        }

        // Vérifier que l'agent existe et a la qualification
        const agent = await requete(
            'SELECT qualifications FROM agents WHERE id_agent = $1',
            [idAgent]
        );

        if (agent.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Agent non trouvé' 
            });
        }

        if (!agent.rows[0].qualifications.includes(position)) {
            return res.status(400).json({ 
                erreur: `L'agent n'a pas la qualification ${position}` 
            });
        }

        // Vérifier que l'agent n'est pas déjà affecté pour ce jour et ce quart
        const dejaAffecte = await requete(
            'SELECT id_affectation FROM affectations WHERE id_agent = $1 AND date_service = $2 AND quart = $3',
            [idAgent, dateService, quart]
        );

        if (dejaAffecte.rows.length > 0) {
            return res.status(400).json({ 
                erreur: 'L\'agent est déjà affecté pour ce jour et ce quart' 
            });
        }

        // Déterminer les horaires
        const horaires = {
            matin: { debut: '06:00:00', fin: '12:30:00' },
            apres_midi: { debut: '12:30:00', fin: '18:30:00' },
            nuit: { debut: '18:30:00', fin: '06:00:00' }
        };

        const resultat = await requete(
            `INSERT INTO affectations 
             (id_planning, id_agent, date_service, quart, position, horaire_debut, horaire_fin, modifie_manuellement)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [
                id,
                idAgent,
                dateService,
                quart,
                position,
                horaires[quart].debut,
                horaires[quart].fin,
                true
            ]
        );

        // Enregistrer dans l'historique
        await requete(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                id,
                'Ajout d\'affectation',
                req.utilisateur.email,
                JSON.stringify({ nouvelleAffectation: resultat.rows[0] })
            ]
        );

        res.status(201).json({
            message: 'Affectation ajoutée avec succès',
            affectation: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de l\'ajout de l\'affectation:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de l\'ajout de l\'affectation' 
        });
    }
};

/**
 * Supprimer une affectation
 */
export const supprimerAffectation = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const idAffectation = parseInt(req.params.idAffectation, 10);

        const resultat = await requete(
            'DELETE FROM affectations WHERE id_affectation = $1 AND id_planning = $2 RETURNING *',
            [idAffectation, id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Affectation non trouvée' 
            });
        }

        // Enregistrer dans l'historique
        await requete(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                id,
                'Suppression d\'affectation',
                req.utilisateur.email,
                JSON.stringify({ affectationSupprimee: resultat.rows[0] })
            ]
        );

        res.json({
            message: 'Affectation supprimée avec succès'
        });

    } catch (erreur) {
        console.error('Erreur lors de la suppression de l\'affectation:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la suppression de l\'affectation' 
        });
    }
};

/**
 * Régénérer le planning à partir d'une date
 */
export const regenererPlanning = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { dateDebut } = req.body;

        // TODO: Implémenter la logique de régénération partielle
        // Cette fonctionnalité nécessite une adaptation de l'algorithme
        // pour commencer à partir d'une date spécifique

        res.status(501).json({ 
            erreur: 'Fonctionnalité de régénération partielle en cours de développement' 
        });

    } catch (erreur) {
        console.error('Erreur lors de la régénération du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la régénération du planning' 
        });
    }
};

/**
 * Obtenir l'historique des modifications d'un planning
 */
export const obtenirHistorique = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { dateDebut, dateFin } = req.query;

        let requeteSQL = `SELECT * FROM historique_plannings WHERE id_planning = $1`;
        const parametres = [id];
        let indexParam = 2;

        // Filtrer par date de début si fournie
        if (dateDebut) {
            requeteSQL += ` AND DATE(date_action) >= $${indexParam}`;
            parametres.push(dateDebut);
            indexParam++;
        }

        // Filtrer par date de fin si fournie
        if (dateFin) {
            requeteSQL += ` AND DATE(date_action) <= $${indexParam}`;
            parametres.push(dateFin);
            indexParam++;
        }

        requeteSQL += ' ORDER BY date_action DESC';

        const resultat = await requete(requeteSQL, parametres);

        res.json({
            total: resultat.rowCount,
            historique: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération de l\'historique:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération de l\'historique' 
        });
    }
};

/**
 * Valider un planning
 */
export const validerPlanning = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        const resultat = await requete(
            `UPDATE plannings 
             SET statut = 'valide', date_modification = CURRENT_TIMESTAMP
             WHERE id_planning = $1
             RETURNING *`,
            [id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Planning non trouvé' 
            });
        }

        // Enregistrer dans l'historique
        await requete(
            `INSERT INTO historique_plannings (id_planning, action, utilisateur, details)
             VALUES ($1, $2, $3, $4)`,
            [
                id,
                'Validation du planning',
                req.utilisateur.email,
                JSON.stringify({ statut: 'valide' })
            ]
        );

        res.json({
            message: 'Planning validé avec succès',
            planning: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la validation du planning:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la validation du planning' 
        });
    }
};

/**
 * Obtenir tous les plannings
 */
export const obtenirTousLesPlannings = async (req, res) => {
    try {
        const { mois, annee } = req.query;
        
        let requeteSQL = 'SELECT * FROM plannings WHERE 1=1';
        const parametres = [];
        let indexParam = 1;

        // Filtrer par mois si fourni
        if (mois) {
            const moisInt = parseInt(mois, 10);
            if (moisInt >= 1 && moisInt <= 12) {
                requeteSQL += ` AND mois = $${indexParam}`;
                parametres.push(moisInt);
                indexParam++;
            }
        }

        // Filtrer par année si fournie
        if (annee) {
            const anneeInt = parseInt(annee, 10);
            if (anneeInt >= 2020 && anneeInt <= 2100) {
                requeteSQL += ` AND annee = $${indexParam}`;
                parametres.push(anneeInt);
                indexParam++;
            }
        }

        requeteSQL += ' ORDER BY annee DESC, mois DESC';

        const resultat = await requete(requeteSQL, parametres);

        res.json({
            total: resultat.rowCount,
            plannings: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des plannings:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des plannings' 
        });
    }
};

