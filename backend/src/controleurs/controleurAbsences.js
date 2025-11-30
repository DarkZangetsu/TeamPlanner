import { requete } from '../config/baseDeDonnees.js';

/**
 * Obtenir toutes les absences avec filtres optionnels
 */
export const obtenirToutesLesAbsences = async (req, res) => {
    try {
        const { idAgent, typeAbsence, dateDebut, dateFin } = req.query;
        
        let sql = `
            SELECT 
                ab.id_absence,
                ab.id_agent,
                ag.nom,
                ag.prenom,
                ab.type_absence,
                ab.date_debut,
                ab.date_fin,
                ab.motif,
                ab.date_creation
            FROM absences ab
            JOIN agents ag ON ab.id_agent = ag.id_agent
            WHERE 1=1
        `;
        const params = [];
        let paramIndex = 1;

        if (idAgent) {
            sql += ` AND ab.id_agent = $${paramIndex}`;
            params.push(idAgent);
            paramIndex++;
        }

        if (typeAbsence) {
            sql += ` AND ab.type_absence = $${paramIndex}`;
            params.push(typeAbsence);
            paramIndex++;
        }

        if (dateDebut && dateFin) {
            sql += ` AND ab.date_debut <= $${paramIndex} AND ab.date_fin >= $${paramIndex + 1}`;
            params.push(dateFin, dateDebut);
            paramIndex += 2;
        } else if (dateDebut) {
            sql += ` AND ab.date_fin >= $${paramIndex}`;
            params.push(dateDebut);
            paramIndex++;
        } else if (dateFin) {
            sql += ` AND ab.date_debut <= $${paramIndex}`;
            params.push(dateFin);
            paramIndex++;
        }

        sql += ' ORDER BY ab.date_debut DESC';

        const resultat = await requete(sql, params);

        res.json({
            total: resultat.rowCount,
            absences: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des absences:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des absences' 
        });
    }
};

/**
 * Obtenir les absences d'un agent spécifique
 */
export const obtenirAbsencesParAgent = async (req, res) => {
    try {
        const { id } = req.params;

        const resultat = await requete(
            `SELECT 
                ab.id_absence,
                ab.id_agent,
                ab.type_absence,
                ab.date_debut,
                ab.date_fin,
                ab.motif,
                ab.date_creation
             FROM absences ab
             WHERE ab.id_agent = $1
             ORDER BY ab.date_debut DESC`,
            [id]
        );

        res.json({
            total: resultat.rowCount,
            absences: resultat.rows
        });

    } catch (erreur) {
        console.error('Erreur lors de la récupération des absences de l\'agent:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération des absences' 
        });
    }
};

/**
 * Obtenir une absence par son ID
 */
export const obtenirAbsenceParId = async (req, res) => {
    try {
        const { id } = req.params;

        const resultat = await requete(
            `SELECT 
                ab.id_absence,
                ab.id_agent,
                ag.nom,
                ag.prenom,
                ab.type_absence,
                ab.date_debut,
                ab.date_fin,
                ab.motif,
                ab.date_creation
             FROM absences ab
             JOIN agents ag ON ab.id_agent = ag.id_agent
             WHERE ab.id_absence = $1`,
            [id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Absence non trouvée' 
            });
        }

        res.json(resultat.rows[0]);

    } catch (erreur) {
        console.error('Erreur lors de la récupération de l\'absence:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la récupération de l\'absence' 
        });
    }
};

/**
 * Ajouter une nouvelle absence
 */
export const ajouterAbsence = async (req, res) => {
    try {
        const { idAgent, typeAbsence, dateDebut, dateFin, motif } = req.body;

        // Vérifier que la date de fin est après la date de début
        if (new Date(dateFin) < new Date(dateDebut)) {
            return res.status(400).json({ 
                erreur: 'La date de fin doit être postérieure ou égale à la date de début' 
            });
        }

        // Vérifier que l'agent existe
        const agentExiste = await requete(
            'SELECT id_agent FROM agents WHERE id_agent = $1',
            [idAgent]
        );

        if (agentExiste.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Agent non trouvé' 
            });
        }

        // Vérifier les chevauchements d'absences
        const chevauchement = await requete(
            `SELECT id_absence FROM absences 
             WHERE id_agent = $1 
             AND date_debut <= $3 
             AND date_fin >= $2`,
            [idAgent, dateDebut, dateFin]
        );

        if (chevauchement.rows.length > 0) {
            return res.status(400).json({ 
                erreur: 'Cette absence chevauche une absence existante pour cet agent' 
            });
        }

        const resultat = await requete(
            `INSERT INTO absences (id_agent, type_absence, date_debut, date_fin, motif)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [idAgent, typeAbsence, dateDebut, dateFin, motif || null]
        );

        res.status(201).json({
            message: 'Absence ajoutée avec succès',
            absence: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de l\'ajout de l\'absence:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de l\'ajout de l\'absence' 
        });
    }
};

/**
 * Importer des absences depuis un CSV
 */
export const importerAbsences = async (req, res) => {
    try {
        const { absences } = req.body;

        if (!Array.isArray(absences) || absences.length === 0) {
            return res.status(400).json({ 
                erreur: 'Format de données invalide' 
            });
        }

        const resultats = {
            succes: 0,
            erreurs: []
        };

        // Traiter chaque absence
        for (let i = 0; i < absences.length; i++) {
            const absence = absences[i];
            
            try {
                // Vérifier les champs requis
                if (!absence.idAgent || !absence.typeAbsence || !absence.dateDebut || !absence.dateFin) {
                    resultats.erreurs.push({
                        ligne: i + 1,
                        erreur: 'Champs requis manquants'
                    });
                    continue;
                }

                // Vérifier que l'agent existe
                const agentExiste = await requete(
                    'SELECT id_agent FROM agents WHERE id_agent = $1',
                    [absence.idAgent]
                );

                if (agentExiste.rows.length === 0) {
                    resultats.erreurs.push({
                        ligne: i + 1,
                        erreur: 'Agent non trouvé'
                    });
                    continue;
                }

                // Insérer l'absence
                await requete(
                    `INSERT INTO absences (id_agent, type_absence, date_debut, date_fin, motif)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [absence.idAgent, absence.typeAbsence, absence.dateDebut, absence.dateFin, absence.motif || null]
                );

                resultats.succes++;

            } catch (erreur) {
                resultats.erreurs.push({
                    ligne: i + 1,
                    erreur: erreur.message
                });
            }
        }

        res.json({
            message: `Import terminé: ${resultats.succes} absences importées`,
            resultats
        });

    } catch (erreur) {
        console.error('Erreur lors de l\'import des absences:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de l\'import des absences' 
        });
    }
};

/**
 * Modifier une absence
 */
export const modifierAbsence = async (req, res) => {
    try {
        const { id } = req.params;
        const { typeAbsence, dateDebut, dateFin, motif } = req.body;

        // Vérifier si l'absence existe
        const absenceExiste = await requete(
            'SELECT id_agent FROM absences WHERE id_absence = $1',
            [id]
        );

        if (absenceExiste.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Absence non trouvée' 
            });
        }

        // Construire la requête de mise à jour dynamiquement
        const champsAModifier = [];
        const valeurs = [];
        let paramIndex = 1;

        if (typeAbsence !== undefined) {
            champsAModifier.push(`type_absence = $${paramIndex}`);
            valeurs.push(typeAbsence);
            paramIndex++;
        }
        if (dateDebut !== undefined) {
            champsAModifier.push(`date_debut = $${paramIndex}`);
            valeurs.push(dateDebut);
            paramIndex++;
        }
        if (dateFin !== undefined) {
            champsAModifier.push(`date_fin = $${paramIndex}`);
            valeurs.push(dateFin);
            paramIndex++;
        }
        if (motif !== undefined) {
            champsAModifier.push(`motif = $${paramIndex}`);
            valeurs.push(motif);
            paramIndex++;
        }

        if (champsAModifier.length === 0) {
            return res.status(400).json({ 
                erreur: 'Aucune modification fournie' 
            });
        }

        valeurs.push(id);
        const sql = `
            UPDATE absences 
            SET ${champsAModifier.join(', ')}
            WHERE id_absence = $${paramIndex}
            RETURNING *
        `;

        const resultat = await requete(sql, valeurs);

        res.json({
            message: 'Absence modifiée avec succès',
            absence: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la modification de l\'absence:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la modification de l\'absence' 
        });
    }
};

/**
 * Supprimer une absence
 */
export const supprimerAbsence = async (req, res) => {
    try {
        const { id } = req.params;

        const resultat = await requete(
            'DELETE FROM absences WHERE id_absence = $1 RETURNING *',
            [id]
        );

        if (resultat.rows.length === 0) {
            return res.status(404).json({ 
                erreur: 'Absence non trouvée' 
            });
        }

        res.json({
            message: 'Absence supprimée avec succès',
            absence: resultat.rows[0]
        });

    } catch (erreur) {
        console.error('Erreur lors de la suppression de l\'absence:', erreur);
        res.status(500).json({ 
            erreur: 'Erreur lors de la suppression de l\'absence' 
        });
    }
};

