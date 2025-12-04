import React, { useState, useEffect } from 'react';
import { Search, History as HistoryIcon, Filter, X } from 'lucide-react';
import { planningsService, agentsService } from '../services/api';
import toast from 'react-hot-toast';
import { format, startOfYear, endOfYear, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

function Historique() {
  const [plannings, setPlannings] = useState([]);
  const [planningsFiltres, setPlanningsFiltres] = useState([]);
  const [planningSelectionne, setPlanningSelectionne] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [historiqueFiltre, setHistoriqueFiltre] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [chargementHistorique, setChargementHistorique] = useState(false);
  const [agents, setAgents] = useState([]);
  
  // Filtres pour les plannings
  const [filtreMois, setFiltreMois] = useState('');
  const [filtreAnnee, setFiltreAnnee] = useState('');
  
  // Filtres pour l'historique
  const [filtreDateDebut, setFiltreDateDebut] = useState('');
  const [filtreDateFin, setFiltreDateFin] = useState('');

  // Charger les agents une fois au démarrage
  useEffect(() => {
    chargerAgents();
  }, []);

  const chargerAgents = async () => {
    try {
      const reponse = await agentsService.obtenirTous();
      setAgents(reponse.data.agents || []);
    } catch (erreur) {
      console.error('Erreur lors du chargement des agents:', erreur);
    }
  };

  // Fonction pour obtenir le nom d'un agent par son ID
  const obtenirNomAgent = (idAgent) => {
    const agent = agents.find(a => a.id_agent === idAgent);
    return agent ? `${agent.nom} ${agent.prenom}` : `Agent #${idAgent}`;
  };

  // Fonction pour parser les détails (peut être une chaîne JSON ou un objet)
  const parserDetails = (details) => {
    if (!details) return null;
    
    // Si c'est déjà un objet, le retourner tel quel
    if (typeof details === 'object') {
      return details;
    }
    
    // Si c'est une chaîne, essayer de la parser
    if (typeof details === 'string') {
      try {
        return JSON.parse(details);
      } catch (e) {
        console.error('Erreur lors du parsing JSON:', e);
        return null;
      }
    }
    
    return null;
  };

  // Fonction pour formater les détails en phrases compréhensibles
  const formaterDetails = (action, details) => {
    const detailsParses = parserDetails(details);
    if (!detailsParses) {
      return null;
    }

    const libellesQuart = {
      matin: 'Matin (06h-12h30)',
      apres_midi: 'Après-midi (12h30-18h30)',
      nuit: 'Nuit (18h30-06h)'
    };

    const libellesPosition = {
      T: 'Tour de contrôle',
      R: 'Approche',
      I: 'En route'
    };

    try {
      switch (action) {
        case 'Génération automatique':
          if (detailsParses.statistiques) {
            const stats = detailsParses.statistiques;
            const phrases = [];
            phrases.push(`• ${stats.totalAffectations || 0} affectation(s) créée(s)`);
            phrases.push(`• ${stats.agentsUtilises || 0} agent(s) utilisé(s)`);
            if (detailsParses.nombreConflits !== undefined) {
              phrases.push(`• ${detailsParses.nombreConflits} conflit(s) détecté(s)`);
            }
            return phrases.join('\n');
          }
          break;

        case 'Création manuelle':
          return 'Planning vide créé pour remplissage manuel';

        case 'Ajout d\'affectation':
          if (detailsParses.nouvelleAffectation) {
            const aff = detailsParses.nouvelleAffectation;
            const dateService = aff.date_service 
              ? format(new Date(aff.date_service), 'dd MMMM yyyy', { locale: fr })
              : 'Date inconnue';
            const nomAgent = obtenirNomAgent(aff.id_agent);
            const quart = libellesQuart[aff.quart] || aff.quart;
            const position = libellesPosition[aff.position] || aff.position;
            const horaire = aff.horaire_debut && aff.horaire_fin 
              ? ` de ${aff.horaire_debut.substring(0, 5)} à ${aff.horaire_fin.substring(0, 5)}`
              : '';
            const modifieManuellement = aff.modifie_manuellement ? ' (modifié manuellement)' : '';
            
            return `Affectation ajoutée : ${nomAgent} en tant que ${position} pour le quart ${quart}${horaire} le ${dateService}${modifieManuellement}`;
          }
          break;

        case 'Modification d\'affectation':
          if (detailsParses.affectationModifiee) {
            const aff = detailsParses.affectationModifiee;
            const dateService = aff.date_service 
              ? format(new Date(aff.date_service), 'dd MMMM yyyy', { locale: fr })
              : 'Date inconnue';
            const nomAgent = obtenirNomAgent(aff.id_agent);
            const quart = libellesQuart[aff.quart] || aff.quart;
            const position = libellesPosition[aff.position] || aff.position;
            const horaire = aff.horaire_debut && aff.horaire_fin 
              ? ` de ${aff.horaire_debut.substring(0, 5)} à ${aff.horaire_fin.substring(0, 5)}`
              : '';
            
            return `Affectation modifiée : ${nomAgent} en tant que ${position} pour le quart ${quart}${horaire} le ${dateService}`;
          }
          break;

        case 'Suppression d\'affectation':
          if (detailsParses.affectationSupprimee) {
            const aff = detailsParses.affectationSupprimee;
            const dateService = aff.date_service 
              ? format(new Date(aff.date_service), 'dd MMMM yyyy', { locale: fr })
              : 'Date inconnue';
            const nomAgent = obtenirNomAgent(aff.id_agent);
            const quart = libellesQuart[aff.quart] || aff.quart;
            const position = libellesPosition[aff.position] || aff.position;
            
            return `Affectation supprimée : ${nomAgent} en tant que ${position} pour le quart ${quart} le ${dateService}`;
          }
          break;

        case 'Validation du planning':
          return 'Planning validé et approuvé';

        default:
          // Pour les autres actions, essayer de formater de manière générique
          if (detailsParses.type === 'planning_vide') {
            return 'Planning vide créé pour remplissage manuel';
          }
          return null;
      }
    } catch (erreur) {
      console.error('Erreur lors du formatage des détails:', erreur, detailsParses);
      return null;
    }

    return null;
  };

  useEffect(() => {
    chargerPlannings();
  }, []);

  useEffect(() => {
    appliquerFiltresPlannings();
  }, [plannings, filtreMois, filtreAnnee]);

  useEffect(() => {
    appliquerFiltresHistorique();
  }, [historique, filtreDateDebut, filtreDateFin]);

  const chargerPlannings = async (moisFiltre = null, anneeFiltre = null) => {
    try {
      setChargement(true);
      const params = {};
      const mois = moisFiltre !== null ? moisFiltre : filtreMois;
      const annee = anneeFiltre !== null ? anneeFiltre : filtreAnnee;
      
      if (mois) params.mois = mois;
      if (annee) params.annee = annee;
      
      const reponse = await planningsService.obtenirTous(params);
      setPlannings(reponse.data.plannings);
    } catch (erreur) {
      toast.error('Erreur lors du chargement des plannings');
    } finally {
      setChargement(false);
    }
  };

  const appliquerFiltresPlannings = () => {
    let filtres = [...plannings];
    
    if (filtreMois) {
      filtres = filtres.filter(p => p.mois === parseInt(filtreMois, 10));
    }
    
    if (filtreAnnee) {
      filtres = filtres.filter(p => p.annee === parseInt(filtreAnnee, 10));
    }
    
    setPlanningsFiltres(filtres);
  };

  const appliquerFiltresHistorique = () => {
    let filtres = [...historique];
    
    if (filtreDateDebut) {
      const dateDebut = new Date(filtreDateDebut);
      dateDebut.setHours(0, 0, 0, 0);
      filtres = filtres.filter(h => {
        const dateAction = new Date(h.date_action);
        dateAction.setHours(0, 0, 0, 0);
        return dateAction >= dateDebut;
      });
    }
    
    if (filtreDateFin) {
      const dateFin = new Date(filtreDateFin);
      dateFin.setHours(23, 59, 59, 999); // Inclure toute la journée
      filtres = filtres.filter(h => {
        const dateAction = new Date(h.date_action);
        return dateAction <= dateFin;
      });
    }
    
    setHistoriqueFiltre(filtres);
  };

  const chargerHistorique = async (idPlanning) => {
    try {
      setChargementHistorique(true);
      setPlanningSelectionne(idPlanning);
      
      const params = {};
      if (filtreDateDebut) params.dateDebut = filtreDateDebut;
      if (filtreDateFin) params.dateFin = filtreDateFin;
      
      const reponse = await planningsService.obtenirHistorique(idPlanning, params);
      setHistorique(reponse.data.historique);
    } catch (erreur) {
      toast.error('Erreur lors du chargement de l\'historique');
    } finally {
      setChargementHistorique(false);
    }
  };

  const reinitialiserFiltresPlannings = () => {
    setFiltreMois('');
    setFiltreAnnee('');
    chargerPlannings('', '');
  };

  const reinitialiserFiltresHistorique = () => {
    setFiltreDateDebut('');
    setFiltreDateFin('');
    if (planningSelectionne) {
      chargerHistorique(planningSelectionne);
    }
  };

  // Obtenir les années uniques des plannings
  const obtenirAnneesUniques = () => {
    const annees = [...new Set(plannings.map(p => p.annee))].sort((a, b) => b - a);
    return annees;
  };

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bleu-ciel-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-gris-800">Historique</h1>
        <p className="text-gris-600 mt-2">
          Consultez l'historique des modifications des plannings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des plannings */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b border-gris-200">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-gris-800">Plannings</h2>
                {(filtreMois || filtreAnnee) && (
                  <button
                    onClick={reinitialiserFiltresPlannings}
                    className="text-xs text-bleu-ciel-500 hover:text-bleu-ciel-600 flex items-center space-x-1"
                    title="Réinitialiser les filtres"
                  >
                    <X className="w-3 h-3" />
                    <span>Réinitialiser</span>
                  </button>
                )}
              </div>
              
              {/* Filtres pour les plannings */}
              <div className="space-y-2 mb-3">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gris-500" />
                  <span className="text-xs font-medium text-gris-600">Filtres :</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={filtreMois}
                    onChange={(e) => {
                      const nouveauMois = e.target.value;
                      setFiltreMois(nouveauMois);
                      chargerPlannings(nouveauMois, null);
                    }}
                    className="text-xs px-2 py-1 border border-gris-300 rounded focus:ring-1 focus:ring-bleu-ciel-500 focus:border-transparent"
                  >
                    <option value="">Tous les mois</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(mois => (
                      <option key={mois} value={mois}>
                        {format(new Date(2024, mois - 1), 'MMMM', { locale: fr })}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filtreAnnee}
                    onChange={(e) => {
                      const nouvelleAnnee = e.target.value;
                      setFiltreAnnee(nouvelleAnnee);
                      chargerPlannings(null, nouvelleAnnee);
                    }}
                    className="text-xs px-2 py-1 border border-gris-300 rounded focus:ring-1 focus:ring-bleu-ciel-500 focus:border-transparent"
                  >
                    <option value="">Toutes les années</option>
                    {obtenirAnneesUniques().map(annee => (
                      <option key={annee} value={annee}>{annee}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="divide-y divide-gris-200 max-h-[600px] overflow-y-auto">
              {planningsFiltres.map((planning) => (
                <button
                  key={planning.id_planning}
                  onClick={() => chargerHistorique(planning.id_planning)}
                  className={`w-full text-left p-4 hover:bg-gris-50 transition-colors ${
                    planningSelectionne === planning.id_planning ? 'bg-bleu-ciel-50' : ''
                  }`}
                >
                  <div className="font-medium text-gris-800">
                    {format(new Date(planning.annee, planning.mois - 1), 'MMMM yyyy', { locale: fr })}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      planning.statut === 'valide' ? 'bg-green-100 text-green-800' :
                      planning.statut === 'brouillon' ? 'bg-gray-100 text-gray-800' :
                      'bg-gris-100 text-gris-800'
                    }`}>
                      {planning.statut}
                    </span>
                    <span className="text-xs text-gris-500">
                      {format(new Date(planning.date_modification), 'dd/MM/yyyy')}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {planningsFiltres.length === 0 && (
              <div className="p-8 text-center text-gris-500">
                {plannings.length === 0 
                  ? 'Aucun planning trouvé'
                  : 'Aucun planning ne correspond aux filtres'}
              </div>
            )}
          </div>
        </div>

        {/* Historique des modifications */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b border-gris-200">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-gris-800">Modifications</h2>
                {planningSelectionne && (filtreDateDebut || filtreDateFin) && (
                  <button
                    onClick={reinitialiserFiltresHistorique}
                    className="text-xs text-bleu-ciel-500 hover:text-bleu-ciel-600 flex items-center space-x-1"
                    title="Réinitialiser les filtres"
                  >
                    <X className="w-3 h-3" />
                    <span>Réinitialiser</span>
                  </button>
                )}
              </div>
              
              {/* Filtres pour l'historique */}
              {planningSelectionne && (
                <div className="space-y-2 mb-3">
                  <div className="flex items-center space-x-2">
                    <Filter className="w-4 h-4 text-gris-500" />
                    <span className="text-xs font-medium text-gris-600">Filtrer par date :</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gris-600 block mb-1">Date début</label>
                      <input
                        type="date"
                        value={filtreDateDebut}
                        onChange={(e) => {
                          setFiltreDateDebut(e.target.value);
                          if (planningSelectionne) {
                            chargerHistorique(planningSelectionne);
                          }
                        }}
                        className="w-full text-xs px-2 py-1 border border-gris-300 rounded focus:ring-1 focus:ring-bleu-ciel-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gris-600 block mb-1">Date fin</label>
                      <input
                        type="date"
                        value={filtreDateFin}
                        onChange={(e) => {
                          setFiltreDateFin(e.target.value);
                          if (planningSelectionne) {
                            chargerHistorique(planningSelectionne);
                          }
                        }}
                        className="w-full text-xs px-2 py-1 border border-gris-300 rounded focus:ring-1 focus:ring-bleu-ciel-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {planningSelectionne ? (
              chargementHistorique ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bleu-ciel-500"></div>
                </div>
              ) : (
                <div className="divide-y divide-gris-200 max-h-[600px] overflow-y-auto">
                  {historiqueFiltre.map((entree) => (
                    <div key={entree.id_historique} className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="bg-bleu-ciel-100 p-2 rounded-full">
                          <HistoryIcon className="w-4 h-4 text-bleu-ciel-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-gris-800">
                              {entree.action}
                            </h3>
                            <span className="text-xs text-gris-500">
                              {format(new Date(entree.date_action), 'dd/MM/yyyy HH:mm', { locale: fr })}
                            </span>
                          </div>
                          <p className="text-sm text-gris-600">
                            Par: {entree.utilisateur}
                          </p>
                          {entree.details && (() => {
                            const detailsFormates = formaterDetails(entree.action, entree.details);
                            return detailsFormates ? (
                              <div className="mt-2 p-3 bg-gris-50 rounded-lg border border-gris-200 text-sm text-gris-700 whitespace-pre-line">
                                {detailsFormates}
                              </div>
                            ) : (
                              <div className="mt-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200 text-xs text-yellow-800">
                                <p className="font-medium mb-1">Détails non formatés :</p>
                                <pre className="whitespace-pre-wrap font-mono text-xs">
                                  {typeof entree.details === 'string' 
                                    ? entree.details 
                                    : JSON.stringify(entree.details, null, 2)}
                                </pre>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  ))}
                  {historiqueFiltre.length === 0 && (
                    <div className="p-8 text-center text-gris-500">
                      {historique.length === 0
                        ? 'Aucune modification enregistrée'
                        : 'Aucune modification ne correspond aux filtres'}
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gris-500">
                <HistoryIcon className="w-16 h-16 mb-4" />
                <p>Sélectionnez un planning pour voir son historique</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Historique;

