import React, { useState, useEffect } from 'react';
import { Users, CalendarOff, Calendar, AlertCircle } from 'lucide-react';
import { agentsService, absencesService, planningsService } from '../services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

function CarteStatistique({ titre, valeur, icone: Icone, couleur }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gris-600">{titre}</p>
          <p className="text-3xl font-bold text-gris-800 mt-2">{valeur}</p>
        </div>
        <div className={`p-3 rounded-full ${couleur}`}>
          <Icone className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

function TableauDeBord() {
  const [statistiques, setStatistiques] = useState({
    nombreAgents: 0,
    nombreAbsences: 0,
    tauxCouverture: 100,
  });
  const [planningActuel, setPlanningActuel] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      setChargement(true);

      // Charger les agents actifs
      const agentsReponse = await agentsService.obtenirTous({ actif: true });
      const nombreAgents = agentsReponse.data.total;

      // Charger les absences du mois en cours
      const maintenant = new Date();
      const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
      const finMois = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 0);

      const absencesReponse = await absencesService.obtenirTous({
        dateDebut: format(debutMois, 'yyyy-MM-dd'),
        dateFin: format(finMois, 'yyyy-MM-dd'),
      });
      const nombreAbsences = absencesReponse.data.total;

      // Charger le planning du mois en cours
      try {
        const planningReponse = await planningsService.obtenirParPeriode(
          maintenant.getMonth() + 1,
          maintenant.getFullYear()
        );
        setPlanningActuel(planningReponse.data);
      } catch {
        setPlanningActuel(null);
      }

      setStatistiques({
        nombreAgents,
        nombreAbsences,
        tauxCouverture: 100, // À calculer selon la logique métier
      });
    } catch (erreur) {
      console.error('Erreur lors du chargement des données:', erreur);
    } finally {
      setChargement(false);
    }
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
        <h1 className="text-3xl font-bold text-gris-800">Tableau de bord</h1>
        <p className="text-gris-600 mt-2">
          Vue d'ensemble de la gestion des plannings
        </p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CarteStatistique
          titre="Agents actifs"
          valeur={statistiques.nombreAgents}
          icone={Users}
          couleur="bg-bleu-ciel-500"
        />
        <CarteStatistique
          titre="Absences ce mois"
          valeur={statistiques.nombreAbsences}
          icone={CalendarOff}
          couleur="bg-orange-500"
        />
        <CarteStatistique
          titre="Taux de couverture"
          valeur={`${statistiques.tauxCouverture}%`}
          icone={Calendar}
          couleur="bg-green-500"
        />
      </div>

      {/* Planning actuel */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gris-800 mb-4">
          Planning du mois en cours
        </h2>
        
        {planningActuel ? (
          <div>
            <div className="flex items-center space-x-4 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                planningActuel.planning.statut === 'valide' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {planningActuel.planning.statut === 'valide' ? 'Validé' : 'Brouillon'}
              </span>
              <span className="text-gris-600">
                {planningActuel.affectations.length} affectations
              </span>
            </div>
            <p className="text-gris-600">
              Dernière modification : {format(new Date(planningActuel.planning.date_modification), 'dd MMMM yyyy à HH:mm', { locale: fr })}
            </p>
          </div>
        ) : (
          <div className="flex items-center space-x-3 text-gris-600">
            <AlertCircle className="w-5 h-5" />
            <p>Aucun planning généré pour ce mois</p>
          </div>
        )}
      </div>

      {/* Alertes et notifications */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gris-800 mb-4">
          Alertes et notifications
        </h2>
        
        {statistiques.nombreAbsences > 0 ? (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <h3 className="font-medium text-orange-800">
                  {statistiques.nombreAbsences} absence(s) ce mois
                </h3>
                <p className="text-sm text-orange-700 mt-1">
                  Vérifiez que les plannings sont à jour avec les absences enregistrées.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gris-600">Aucune alerte pour le moment</p>
        )}
      </div>
    </div>
  );
}

export default TableauDeBord;

