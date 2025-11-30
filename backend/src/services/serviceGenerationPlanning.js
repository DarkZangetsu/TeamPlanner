import { addDays, format, getDaysInMonth, startOfMonth } from 'date-fns';
import { requete } from '../config/baseDeDonnees.js';

/**
 * Configuration des effectifs requis par quart et position
 */
const EFFECTIFS_REQUIS = {
    matin: { T: 2, R: 2, I: 3 },
    apres_midi: { T: 2, R: 2, I: 3 },
    nuit: { T: 2, R: 2, I: 4 }
};

/**
 * Configuration des horaires
 */
const HORAIRES = {
    matin: { debut: '06:00:00', fin: '12:30:00' },
    apres_midi: { debut: '12:30:00', fin: '18:30:00' },
    nuit: { debut: '18:30:00', fin: '06:00:00' }
};

/**
 * Classe pour gérer la génération automatique des plannings
 */
class GenerateurPlanning {
    constructor(mois, annee) {
        this.mois = mois;
        this.annee = annee;
        this.affectations = [];
        this.agentsDisponibles = [];
        this.absences = new Map();
        this.dernieresAffectationsAgents = new Map();
        this.conflits = [];
    }

    /**
     * Charger les agents disponibles
     */
    async chargerAgents() {
        const resultat = await requete(
            'SELECT id_agent, nom, prenom, qualifications FROM agents WHERE actif = TRUE ORDER BY id_agent',
            []
        );
        this.agentsDisponibles = resultat.rows;
    }

    /**
     * Charger les absences du mois
     */
    async chargerAbsences() {
        const dateDebut = new Date(this.annee, this.mois - 1, 1);
        const dateFin = new Date(this.annee, this.mois, 0);

        const resultat = await requete(
            `SELECT id_agent, date_debut, date_fin, type_absence 
             FROM absences 
             WHERE date_debut <= $1 AND date_fin >= $2`,
            [dateFin, dateDebut]
        );

        // Indexer les absences par agent
        resultat.rows.forEach(absence => {
            if (!this.absences.has(absence.id_agent)) {
                this.absences.set(absence.id_agent, []);
            }
            this.absences.get(absence.id_agent).push(absence);
        });
    }

    /**
     * Charger les dernières affectations du mois précédent
     */
    async chargerDernieresAffectations() {
        const moisPrecedent = this.mois === 1 ? 12 : this.mois - 1;
        const anneePrecedente = this.mois === 1 ? this.annee - 1 : this.annee;

        const resultat = await requete(
            `SELECT p.mois, p.annee, a.id_agent, a.date_service, a.quart, a.position
             FROM affectations a
             JOIN plannings p ON a.id_planning = p.id_planning
             WHERE p.mois = $1 AND p.annee = $2
             ORDER BY a.date_service DESC, 
                      CASE a.quart 
                          WHEN 'nuit' THEN 3 
                          WHEN 'apres_midi' THEN 2 
                          WHEN 'matin' THEN 1 
                      END DESC`,
            [moisPrecedent, anneePrecedente]
        );

        // Stocker la dernière affectation de chaque agent
        resultat.rows.forEach(aff => {
            if (!this.dernieresAffectationsAgents.has(aff.id_agent)) {
                this.dernieresAffectationsAgents.set(aff.id_agent, aff);
            }
        });
    }

    /**
     * Vérifier si un agent est absent à une date donnée
     */
    estAbsent(idAgent, date) {
        const absencesAgent = this.absences.get(idAgent);
        if (!absencesAgent) return false;

        return absencesAgent.some(absence => {
            const dateAbsence = new Date(date);
            const dateDebut = new Date(absence.date_debut);
            const dateFin = new Date(absence.date_fin);
            return dateAbsence >= dateDebut && dateAbsence <= dateFin;
        });
    }

    /**
     * Vérifier si un agent possède la qualification requise
     */
    aQualification(agent, position) {
        return agent.qualifications.includes(position);
    }

    /**
     * Calculer le nombre de jours depuis la dernière affectation
     */
    joursDepuisDerniereAffectation(idAgent, dateActuelle) {
        if (!this.dernieresAffectationsAgents.has(idAgent)) {
            return 999; // Très grand nombre si aucune affectation précédente
        }

        const derniereAff = this.dernieresAffectationsAgents.get(idAgent);
        const dateDerniere = new Date(derniereAff.date_service);
        const dateAct = new Date(dateActuelle);
        const diff = Math.floor((dateAct - dateDerniere) / (1000 * 60 * 60 * 24));

        return diff;
    }

    /**
     * Obtenir le prochain quart recommandé pour un agent
     */
    obtenirProchainQuart(idAgent, dateActuelle) {
        if (!this.dernieresAffectationsAgents.has(idAgent)) {
            return 'apres_midi'; // Par défaut, commencer par un après-midi
        }

        const derniereAff = this.dernieresAffectationsAgents.get(idAgent);
        const joursDepuis = this.joursDepuisDerniereAffectation(idAgent, dateActuelle);

        // Si plus de 5 jours, reprendre par un après-midi
        if (joursDepuis >= 5) {
            return 'apres_midi';
        }

        // Après une nuit, au moins 2 jours de repos
        if (derniereAff.quart === 'nuit') {
            if (joursDepuis < 3) {
                return null; // Repos obligatoire
            }
            return 'apres_midi'; // Reprise après repos
        }

        // Schéma normal: après-midi → matin (J+1) → nuit (J+1 ou J+2)
        if (derniereAff.quart === 'apres_midi' && joursDepuis === 1) {
            return 'matin';
        }

        if (derniereAff.quart === 'matin' && (joursDepuis === 0 || joursDepuis === 1)) {
            return 'nuit';
        }

        return 'apres_midi';
    }

    /**
     * Obtenir les agents disponibles pour un quart et une position
     */
    obtenirAgentsDisponibles(date, quart, position) {
        return this.agentsDisponibles.filter(agent => {
            // Vérifier la qualification
            if (!this.aQualification(agent, position)) {
                return false;
            }

            // Vérifier l'absence
            if (this.estAbsent(agent.id_agent, date)) {
                return false;
            }

            // Vérifier si déjà affecté ce jour
            const dejaAffecte = this.affectations.some(aff => 
                aff.id_agent === agent.id_agent && 
                aff.date_service === date
            );
            if (dejaAffecte) {
                return false;
            }

            // Vérifier le respect de la rotation
            const quartRecommande = this.obtenirProchainQuart(agent.id_agent, date);
            if (quartRecommande === null) {
                return false; // Agent en repos obligatoire
            }

            return true;
        });
    }

    /**
     * Sélectionner le meilleur agent pour une affectation
     */
    selectionnerMeilleurAgent(agentsDisponibles, date, quart, position) {
        if (agentsDisponibles.length === 0) return null;

        // Calculer un score pour chaque agent
        const agentsAvecScore = agentsDisponibles.map(agent => {
            let score = 0;

            // Préférer les agents qui n'ont pas travaillé récemment
            const joursDepuis = this.joursDepuisDerniereAffectation(agent.id_agent, date);
            score += joursDepuis * 10;

            // Bonus si le quart correspond à la rotation normale
            const quartRecommande = this.obtenirProchainQuart(agent.id_agent, date);
            if (quartRecommande === quart) {
                score += 50;
            }

            // Compter le nombre d'affectations déjà effectuées ce mois
            const affectationsCeMois = this.affectations.filter(
                aff => aff.id_agent === agent.id_agent
            ).length;
            score -= affectationsCeMois * 5; // Pénalité pour équilibrer la charge

            return { agent, score };
        });

        // Trier par score décroissant
        agentsAvecScore.sort((a, b) => b.score - a.score);

        return agentsAvecScore[0].agent;
    }

    /**
     * Générer les affectations pour un jour et un quart
     */
    genererAffectationsQuart(date, quart) {
        const effectifs = EFFECTIFS_REQUIS[quart];
        const horaires = HORAIRES[quart];
        const affectationsQuart = [];

        // Pour chaque position (T, R, I)
        for (const [position, nombre] of Object.entries(effectifs)) {
            for (let i = 0; i < nombre; i++) {
                const agentsDisponibles = this.obtenirAgentsDisponibles(date, quart, position);
                const agent = this.selectionnerMeilleurAgent(agentsDisponibles, date, quart, position);

                if (agent) {
                    const affectation = {
                        id_agent: agent.id_agent,
                        date_service: date,
                        quart: quart,
                        position: position,
                        horaire_debut: horaires.debut,
                        horaire_fin: horaires.fin,
                        modifie_manuellement: false
                    };

                    affectationsQuart.push(affectation);
                    this.affectations.push(affectation);

                    // Mettre à jour la dernière affectation de l'agent
                    this.dernieresAffectationsAgents.set(agent.id_agent, {
                        date_service: date,
                        quart: quart,
                        position: position
                    });
                } else {
                    // Conflit: impossible de trouver un agent
                    this.conflits.push({
                        date: date,
                        quart: quart,
                        position: position,
                        message: `Impossible de trouver un agent qualifié ${position} pour le ${quart}`
                    });
                }
            }
        }

        return affectationsQuart;
    }

    /**
     * Générer le planning complet du mois
     */
    async generer() {
        // Charger les données nécessaires
        await this.chargerAgents();
        await this.chargerAbsences();
        await this.chargerDernieresAffectations();

        const nombreJours = getDaysInMonth(new Date(this.annee, this.mois - 1));

        // Pour chaque jour du mois
        for (let jour = 1; jour <= nombreJours; jour++) {
            const date = format(new Date(this.annee, this.mois - 1, jour), 'yyyy-MM-dd');

            // Générer les affectations pour chaque quart
            this.genererAffectationsQuart(date, 'matin');
            this.genererAffectationsQuart(date, 'apres_midi');
            this.genererAffectationsQuart(date, 'nuit');
        }

        return {
            affectations: this.affectations,
            conflits: this.conflits,
            statistiques: {
                totalAffectations: this.affectations.length,
                totalConflits: this.conflits.length,
                agentsUtilises: new Set(this.affectations.map(a => a.id_agent)).size
            }
        };
    }
}

/**
 * Fonction principale pour générer un planning
 */
export const genererPlanning = async (mois, annee, continuerDuPrecedent = true) => {
    const generateur = new GenerateurPlanning(mois, annee);
    return await generateur.generer();
};

export default { genererPlanning };

