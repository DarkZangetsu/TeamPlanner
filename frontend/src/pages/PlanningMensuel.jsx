import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2, Calendar, X, Plus, Trash2, Edit2 } from 'lucide-react';
import { planningsService, agentsService } from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { format, getDaysInMonth} from 'date-fns';
import { fr } from 'date-fns/locale';
import { exporterVersExcel, exporterVersPDF } from '../utils/export';
import Dialog from '../components/common/Dialog';

const QUARTS = [
  { valeur: 'matin', libelle: 'Matin (06h-12h30)' },
  { valeur: 'apres_midi', libelle: 'Après-midi (12h30-18h30)' },
  { valeur: 'nuit', libelle: 'Nuit (18h30-06h)' },
];

function PlanningMensuel() {
  const { estAdmin } = useAuthStore();
  const [dateSelectionnee, setDateSelectionnee] = useState(new Date());
  const [planning, setPlanning] = useState(null);
  const [affectations, setAffectations] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [generation, setGeneration] = useState(false);
  const [modalOuverte, setModalOuverte] = useState(false);
  const [celluleSelectionnee, setCelluleSelectionnee] = useState(null);
  const [agentsDisponibles, setAgentsDisponibles] = useState([]);
  const [chargementAgents, setChargementAgents] = useState(false);
  const [affectationEnModification, setAffectationEnModification] = useState(null);
  const [dialogConfirmation, setDialogConfirmation] = useState({ 
    ouvert: false, 
    type: null, 
    message: '', 
    onConfirmer: null 
  });

  const mois = dateSelectionnee.getMonth() + 1;
  const annee = dateSelectionnee.getFullYear();

  useEffect(() => {
    chargerPlanning();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mois, annee]);

  const chargerPlanning = async () => {
    try {
      setChargement(true);
      console.log(`[PlanningMensuel] Chargement planning pour mois ${mois}, année ${annee}`);
      const reponse = await planningsService.obtenirParPeriode(mois, annee);
      console.log('[PlanningMensuel] Réponse API:', reponse.data);
      setPlanning(reponse.data.planning);
      setAffectations(reponse.data.affectations || []);
      console.log(`[PlanningMensuel] Planning chargé:`, reponse.data.planning);
      console.log(`[PlanningMensuel] Nombre d'affectations:`, reponse.data.affectations?.length || 0);
    } catch (erreur) {
      console.error('[PlanningMensuel] Erreur lors du chargement:', erreur);
      if (erreur.response?.status === 404) {
        setPlanning(null);
        setAffectations([]);
      } else {
        toast.error('Erreur lors du chargement du planning');
      }
    } finally {
      setChargement(false);
    }
  };

  const creerPlanningVide = async () => {
    if (!estAdmin()) {
      toast.error('Droits administrateur requis');
      return;
    }

    if (planning) {
      setDialogConfirmation({
        ouvert: true,
        type: 'creer',
        message: 'Un planning existe déjà pour ce mois. Le recréer écrasera les données existantes. Continuer ?',
        onConfirmer: async () => {
          try {
            setGeneration(true);
            console.log(`[PlanningMensuel] Création planning vide pour mois ${mois}, année ${annee}`);
            const reponse = await planningsService.creer(mois, annee);
            console.log('[PlanningMensuel] Réponse création:', reponse.data);
            
            toast.success('Planning créé avec succès. Vous pouvez maintenant ajouter des affectations manuellement.');
            
            // Attendre un peu pour s'assurer que la base de données est à jour
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Recharger le planning
            await chargerPlanning();
          } catch (erreur) {
            console.error('[PlanningMensuel] Erreur lors de la création:', erreur);
            toast.error(erreur.response?.data?.erreur || 'Erreur lors de la création du planning');
          } finally {
            setGeneration(false);
          }
        }
      });
      return;
    }

    try {
      setGeneration(true);
      console.log(`[PlanningMensuel] Création planning vide pour mois ${mois}, année ${annee}`);
      const reponse = await planningsService.creer(mois, annee);
      console.log('[PlanningMensuel] Réponse création:', reponse.data);
      
      toast.success('Planning créé avec succès. Vous pouvez maintenant ajouter des affectations manuellement.');
      
      // Attendre un peu pour s'assurer que la base de données est à jour
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Recharger le planning
      await chargerPlanning();
    } catch (erreur) {
      console.error('[PlanningMensuel] Erreur lors de la création:', erreur);
      toast.error(erreur.response?.data?.erreur || 'Erreur lors de la création du planning');
    } finally {
      setGeneration(false);
    }
  };

  const genererPlanning = async () => {
    if (!estAdmin()) {
      toast.error('Droits administrateur requis');
      return;
    }

    if (planning) {
      setDialogConfirmation({
        ouvert: true,
        type: 'generer',
        message: 'Un planning existe déjà pour ce mois. Le régénérer écrasera les données existantes. Continuer ?',
        onConfirmer: async () => {
          try {
            setGeneration(true);
            console.log(`[PlanningMensuel] Génération planning pour mois ${mois}, année ${annee}`);
            const reponse = await planningsService.generer(mois, annee, true);
            console.log('[PlanningMensuel] Réponse génération:', reponse.data);
            
            toast.success('Planning généré avec succès');
            
            if (reponse.data.conflits && reponse.data.conflits.length > 0) {
              toast.error(`${reponse.data.conflits.length} conflit(s) détecté(s)`, { duration: 5000 });
            }
            
            // Attendre un peu pour s'assurer que la base de données est à jour
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Recharger le planning
            await chargerPlanning();
          } catch (erreur) {
            console.error('[PlanningMensuel] Erreur lors de la génération:', erreur);
            toast.error('Erreur lors de la génération du planning');
          } finally {
            setGeneration(false);
          }
        }
      });
      return;
    }

    try {
      setGeneration(true);
      console.log(`[PlanningMensuel] Génération planning pour mois ${mois}, année ${annee}`);
      const reponse = await planningsService.generer(mois, annee, true);
      console.log('[PlanningMensuel] Réponse génération:', reponse.data);
      
      toast.success('Planning généré avec succès');
      
      if (reponse.data.conflits && reponse.data.conflits.length > 0) {
        toast.error(`${reponse.data.conflits.length} conflit(s) détecté(s)`, { duration: 5000 });
      }
      
      // Attendre un peu pour s'assurer que la base de données est à jour
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Recharger le planning
      await chargerPlanning();
    } catch (erreur) {
      console.error('[PlanningMensuel] Erreur lors de la génération:', erreur);
      toast.error('Erreur lors de la génération du planning');
    } finally {
      setGeneration(false);
    }
  };

  const changerMois = (delta) => {
    const nouvelleDate = new Date(annee, mois - 1 + delta, 1);
    setDateSelectionnee(nouvelleDate);
  };

  const obtenirAffectationsJour = (jour, quart) => {
    const dateService = format(new Date(annee, mois - 1, jour), 'yyyy-MM-dd');
    const resultat = affectations.filter(
      aff => {
        // Normaliser les dates pour la comparaison (enlever l'heure si présente)
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateService && aff.quart === quart;
      }
    );
    if (resultat.length > 0) {
      console.log(`[PlanningMensuel] Affectations trouvées pour ${dateService} ${quart}:`, resultat.length);
    }
    return resultat;
  };

  const nombreJours = getDaysInMonth(dateSelectionnee);

  const exporterExcel = () => {
    if (!planning || affectations.length === 0) {
      toast.error('Aucun planning à exporter');
      return;
    }
    exporterVersExcel(planning, affectations, `planning_${mois}_${annee}`);
  };

  const exporterPDF = () => {
    if (!planning || affectations.length === 0) {
      toast.error('Aucun planning à exporter');
      return;
    }
    exporterVersPDF(planning, affectations, `planning_${mois}_${annee}`);
  };

  const ouvrirModalAjout = async (jour, quart, position) => {
    if (!planning) {
      toast.error('Veuillez d\'abord créer un planning pour ce mois');
      return;
    }

    const dateService = format(new Date(annee, mois - 1, jour), 'yyyy-MM-dd');
    setCelluleSelectionnee({ jour, quart, position, dateService });
    setAffectationEnModification(null);
    setModalOuverte(true);
    
    // Charger les agents disponibles
    await chargerAgentsDisponibles(dateService, quart, position);
  };

  const ouvrirModalModification = async (affectation) => {
    const dateService = affectation.date_service.split('T')[0];
    setCelluleSelectionnee({ 
      jour: new Date(dateService).getDate(), 
      quart: affectation.quart, 
      position: affectation.position,
      dateService 
    });
    setAffectationEnModification(affectation);
    setModalOuverte(true);
    
    // Charger les agents disponibles
    await chargerAgentsDisponibles(dateService, affectation.quart, affectation.position);
  };

  const chargerAgentsDisponibles = async (dateService, quart, position) => {
    try {
      setChargementAgents(true);
      const reponse = await agentsService.obtenirDisponiblesPourAffectation({
        dateService,
        quart,
        position,
        idPlanning: planning.id_planning
      });
      setAgentsDisponibles(reponse.data.agents || []);
    } catch (erreur) {
      console.error('Erreur lors du chargement des agents disponibles:', erreur);
      toast.error('Erreur lors du chargement des agents disponibles');
      setAgentsDisponibles([]);
    } finally {
      setChargementAgents(false);
    }
  };

  const ajouterAffectation = async (idAgent) => {
    if (!planning || !celluleSelectionnee) return;

    try {
      await planningsService.ajouterAffectation(planning.id_planning, {
        idAgent,
        dateService: celluleSelectionnee.dateService,
        quart: celluleSelectionnee.quart,
        position: celluleSelectionnee.position
      });
      
      toast.success('Affectation ajoutée avec succès');
      setModalOuverte(false);
      await chargerPlanning();
    } catch (erreur) {
      console.error('Erreur lors de l\'ajout de l\'affectation:', erreur);
      toast.error(erreur.response?.data?.erreur || 'Erreur lors de l\'ajout de l\'affectation');
    }
  };

  const modifierAffectation = async (idAgent) => {
    if (!planning || !affectationEnModification || !celluleSelectionnee) return;

    try {
      await planningsService.modifierAffectation(
        planning.id_planning,
        affectationEnModification.id_affectation,
        { idAgent, position: celluleSelectionnee.position }
      );
      
      toast.success('Affectation modifiée avec succès');
      setModalOuverte(false);
      await chargerPlanning();
    } catch (erreur) {
      console.error('Erreur lors de la modification de l\'affectation:', erreur);
      toast.error(erreur.response?.data?.erreur || 'Erreur lors de la modification de l\'affectation');
    }
  };

  const supprimerAffectation = async (affectation) => {
    if (!planning) return;

    setDialogConfirmation({
      ouvert: true,
      type: 'supprimer',
      message: `Êtes-vous sûr de vouloir supprimer l'affectation de ${affectation.nom} ${affectation.prenom} ?`,
      onConfirmer: async () => {
        try {
          await planningsService.supprimerAffectation(
            planning.id_planning,
            affectation.id_affectation
          );
          
          toast.success('Affectation supprimée avec succès');
          await chargerPlanning();
        } catch (erreur) {
          console.error('Erreur lors de la suppression de l\'affectation:', erreur);
          toast.error(erreur.response?.data?.erreur || 'Erreur lors de la suppression de l\'affectation');
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gris-800">Planning mensuel</h1>
          <p className="text-gris-600 mt-2">
            {format(dateSelectionnee, 'MMMM yyyy', { locale: fr })} (Mois: {mois}, Année: {annee})
          </p>
          {planning && (
            <p className="text-sm text-gris-500 mt-1">
              Planning ID: {planning.id_planning} | Statut: {planning.statut} | Affectations: {affectations.length}
            </p>
          )}
        </div>
      </div>

      {/* Barre d'outils */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between">
          {/* Navigation mois */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => changerMois(-1)}
              className="p-2 hover:bg-gris-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <span className="font-medium text-gris-800 min-w-[150px] text-center capitalize">
              {format(dateSelectionnee, 'MMMM yyyy', { locale: fr })}
            </span>
            
            <button
              onClick={() => changerMois(1)}
              className="p-2 hover:bg-gris-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-3">
            {estAdmin() && (
              <>
                <button
                  onClick={creerPlanningVide}
                  disabled={generation}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                  title="Créer un planning vide pour remplissage manuel"
                >
                  {generation ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Création...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Créer planning vide</span>
                    </>
                  )}
                </button>
                <button
                  onClick={genererPlanning}
                  disabled={generation}
                  className="flex items-center space-x-2 px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors disabled:opacity-50"
                  title="Générer automatiquement le planning"
                >
                  {generation ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Génération...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-5 h-5" />
                      <span>Générer automatiquement</span>
                    </>
                  )}
                </button>
              </>
            )}

            {planning && (
              <>
                <button
                  onClick={exporterExcel}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  <span>Excel</span>
                </button>
                
                <button
                  onClick={exporterPDF}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  <span>PDF</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Planning */}
      {chargement ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bleu-ciel-500"></div>
        </div>
      ) : planning ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {affectations.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gris-600 mb-4">
                Le planning existe mais aucune affectation n'a été trouvée.
              </p>
              <p className="text-sm text-gris-500">
                Total d'affectations attendues: {nombreJours * 3 * 7} (30 jours × 3 quarts × 7 postes)
              </p>
              <p className="text-sm text-gris-500 mt-2">
                Affectations chargées: {affectations.length}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gris-200">
                <thead className="bg-gris-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gris-500 uppercase sticky left-0 bg-gris-50">
                      Jour
                    </th>
                    {QUARTS.map(quart => (
                      <th key={quart.valeur} className="px-4 py-3 text-left text-xs font-medium text-gris-500 uppercase">
                        {quart.libelle}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gris-200">
                  {Array.from({ length: nombreJours }, (_, i) => i + 1).map(jour => (
                    <tr key={jour} className="hover:bg-gris-50">
                      <td className="px-4 py-4 whitespace-nowrap font-medium text-gris-900 sticky left-0 bg-white">
                        {jour} {format(new Date(annee, mois - 1, jour), 'EEE', { locale: fr })}
                      </td>
                      {QUARTS.map(quart => {
                        const affectationsQuart = obtenirAffectationsJour(jour, quart.valeur);
                        const positionsRequises = quart.valeur === 'nuit' 
                          ? { T: 2, R: 2, I: 4 }
                          : { T: 2, R: 2, I: 3 };
                        
                        return (
                          <td key={quart.valeur} className="px-4 py-4 align-top">
                            <div className="space-y-1">
                              {['T', 'R', 'I'].map(position => {
                                const affectationsPosition = affectationsQuart.filter(aff => aff.position === position);
                                const nombreRequis = positionsRequises[position];
                                const nombreActuel = affectationsPosition.length;
                                
                                return (
                                  <div key={position} className="mb-1">
                                    {affectationsPosition.map(aff => (
                                      <div
                                        key={aff.id_affectation}
                                        className={`text-xs px-2 py-1 rounded mb-1 group relative ${
                                          aff.position === 'T' ? 'bg-blue-100 text-blue-800' :
                                          aff.position === 'R' ? 'bg-green-100 text-green-800' :
                                          'bg-purple-100 text-purple-800'
                                        } ${aff.modifie_manuellement ? 'border-2 border-orange-400' : ''}`}
                                        title={`${aff.nom} ${aff.prenom} - ${aff.position}`}
                                      >
                                        <div className="flex items-center justify-between">
                                          <span>
                                            <span className="font-medium">{aff.position}</span> - {aff.nom}
                                          </span>
                                          {estAdmin() && (
                                            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <button
                                                onClick={() => ouvrirModalModification(aff)}
                                                className="p-1 hover:bg-blue-200 rounded"
                                                title="Modifier"
                                              >
                                                <Edit2 className="w-3 h-3" />
                                              </button>
                                              <button
                                                onClick={() => supprimerAffectation(aff)}
                                                className="p-1 hover:bg-red-200 rounded"
                                                title="Supprimer"
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                    {nombreActuel < nombreRequis && estAdmin() && (
                                      <button
                                        onClick={() => ouvrirModalAjout(jour, quart.valeur, position)}
                                        className="text-xs px-2 py-1 rounded border-2 border-dashed border-gris-300 text-gris-500 hover:border-bleu-ciel-500 hover:text-bleu-ciel-500 w-full flex items-center justify-center space-x-1"
                                        title={`Ajouter ${position} (${nombreRequis - nombreActuel} manquant)`}
                                      >
                                        <Plus className="w-3 h-3" />
                                        <span>{position} ({nombreRequis - nombreActuel})</span>
                                      </button>
                                    )}
                                    {nombreActuel === 0 && !estAdmin() && (
                                      <span className="text-xs text-gris-400 italic">-</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Calendar className="w-16 h-16 text-gris-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gris-800 mb-2">
            Aucun planning pour ce mois
          </h3>
          <p className="text-gris-600 mb-6">
            Créez un planning vide pour le remplir manuellement, ou générez-le automatiquement
          </p>
          {estAdmin() && (
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={creerPlanningVide}
                disabled={generation}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {generation ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Création en cours...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span>Créer planning vide</span>
                  </>
                )}
              </button>
              <button
                onClick={genererPlanning}
                disabled={generation}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors disabled:opacity-50"
              >
                {generation ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Génération en cours...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-5 h-5" />
                    <span>Générer automatiquement</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Légende */}
      {planning && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium text-gris-800 mb-3">Légende</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-100 rounded"></div>
              <span className="text-sm text-gris-600">T - Tour de contrôle</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 rounded"></div>
              <span className="text-sm text-gris-600">R - Approche</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-100 rounded"></div>
              <span className="text-sm text-gris-600">I - En route</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-orange-400 rounded"></div>
              <span className="text-sm text-gris-600">Modifié manuellement</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de sélection d'agent */}
      {modalOuverte && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gris-200 p-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gris-800">
                {affectationEnModification ? 'Modifier l\'affectation' : 'Ajouter une affectation'}
              </h3>
              <button
                onClick={() => setModalOuverte(false)}
                className="p-1 hover:bg-gris-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4">
              {celluleSelectionnee && (
                <div className="mb-4 p-3 bg-gris-50 rounded-lg">
                  <p className="text-sm text-gris-600">
                    <span className="font-medium">Date:</span> {format(new Date(celluleSelectionnee.dateService), 'dd MMMM yyyy', { locale: fr })}
                  </p>
                  <p className="text-sm text-gris-600">
                    <span className="font-medium">Quart:</span> {QUARTS.find(q => q.valeur === celluleSelectionnee.quart)?.libelle}
                  </p>
                  <p className="text-sm text-gris-600">
                    <span className="font-medium">Position:</span> {
                      celluleSelectionnee.position === 'T' ? 'Tour de contrôle' :
                      celluleSelectionnee.position === 'R' ? 'Approche' : 'En route'
                    }
                  </p>
                </div>
              )}

              {chargementAgents ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-bleu-ciel-500" />
                </div>
              ) : agentsDisponibles.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gris-600">Aucun agent disponible pour cette affectation</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gris-700 mb-3">
                    Sélectionnez un agent ({agentsDisponibles.length} disponible{agentsDisponibles.length > 1 ? 's' : ''})
                  </p>
                  {agentsDisponibles.map(agent => (
                    <button
                      key={agent.id_agent}
                      onClick={() => affectationEnModification 
                        ? modifierAffectation(agent.id_agent)
                        : ajouterAffectation(agent.id_agent)
                      }
                      className="w-full text-left p-3 border border-gris-200 rounded-lg hover:bg-bleu-ciel-50 hover:border-bleu-ciel-500 transition-colors"
                    >
                      <div className="font-medium text-gris-800">
                        {agent.nom} {agent.prenom}
                      </div>
                      <div className="text-xs text-gris-500 mt-1">
                        Qualifications: {agent.qualifications.join(', ')}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dialog de confirmation */}
      <Dialog
        ouvert={dialogConfirmation.ouvert}
        onFermer={() => setDialogConfirmation({ ouvert: false, type: null, message: '', onConfirmer: null })}
        titre={
          dialogConfirmation.type === 'supprimer' ? 'Confirmer la suppression' :
          dialogConfirmation.type === 'creer' ? 'Confirmer la création' :
          'Confirmer la régénération'
        }
        message={dialogConfirmation.message}
        type="confirm"
        labelConfirmer={
          dialogConfirmation.type === 'supprimer' ? 'Supprimer' :
          dialogConfirmation.type === 'creer' ? 'Créer' :
          'Régénérer'
        }
        labelAnnuler="Annuler"
        onConfirmer={dialogConfirmation.onConfirmer}
        couleurConfirmer={dialogConfirmation.type === 'supprimer' ? 'rouge' : 'bleu-ciel'}
      />
    </div>
  );
}

export default PlanningMensuel;

