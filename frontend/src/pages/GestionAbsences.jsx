import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Calendar } from 'lucide-react';
import { absencesService, agentsService } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import ModaleAbsence from '../components/absences/ModaleAbsence';
import Dialog from '../components/common/Dialog';

const TYPES_ABSENCE = {
  conge: 'Congé',
  stage: 'Stage',
  formation: 'Formation',
  maladie: 'Maladie',
};

function GestionAbsences() {
  const [absences, setAbsences] = useState([]);
  const [agents, setAgents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [filtreType, setFiltreType] = useState('tous');
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [absenceSelectionnee, setAbsenceSelectionnee] = useState(null);
  const [dialogSuppression, setDialogSuppression] = useState({ ouvert: false, idAbsence: null });

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      setChargement(true);
      const [absencesReponse, agentsReponse] = await Promise.all([
        absencesService.obtenirTous(),
        agentsService.obtenirTous(),
      ]);
      setAbsences(absencesReponse.data.absences);
      setAgents(agentsReponse.data.agents);
    } catch (erreur) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setChargement(false);
    }
  };

  const ouvrirModale = (absence = null) => {
    setAbsenceSelectionnee(absence);
    setModaleOuverte(true);
  };

  const fermerModale = () => {
    setAbsenceSelectionnee(null);
    setModaleOuverte(false);
  };

  const ouvrirDialogSuppression = (id) => {
    setDialogSuppression({ ouvert: true, idAbsence: id });
  };

  const supprimerAbsence = async () => {
    const { idAbsence } = dialogSuppression;
    if (!idAbsence) return;

    try {
      await absencesService.supprimer(idAbsence);
      toast.success('Absence supprimée avec succès');
      setDialogSuppression({ ouvert: false, idAbsence: null });
      chargerDonnees();
    } catch (erreur) {
      toast.error('Erreur lors de la suppression de l\'absence');
    }
  };

  const absencesFiltrees = absences.filter(absence => {
    const correspondRecherche = 
      absence.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      absence.prenom.toLowerCase().includes(recherche.toLowerCase());

    const correspondType = 
      filtreType === 'tous' || absence.type_absence === filtreType;

    return correspondRecherche && correspondType;
  });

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gris-800">Gestion des absences</h1>
          <p className="text-gris-600 mt-2">
            {absencesFiltrees.length} absence(s) trouvée(s)
          </p>
        </div>
        
        <button
          onClick={() => ouvrirModale()}
          className="flex items-center space-x-2 px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nouvelle absence</span>
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gris-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher par nom d'agent..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
            />
          </div>

          {/* Filtres */}
          <select
            value={filtreType}
            onChange={(e) => setFiltreType(e.target.value)}
            className="px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
          >
            <option value="tous">Tous les types</option>
            {Object.entries(TYPES_ABSENCE).map(([valeur, libelle]) => (
              <option key={valeur} value={valeur}>{libelle}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tableau des absences */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gris-200">
            <thead className="bg-gris-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Date début
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Date fin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Motif
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gris-200">
              {absencesFiltrees.map((absence) => (
                <tr key={absence.id_absence} className="hover:bg-gris-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gris-900">
                      {absence.nom} {absence.prenom}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      absence.type_absence === 'conge' ? 'bg-blue-100 text-blue-800' :
                      absence.type_absence === 'stage' ? 'bg-green-100 text-green-800' :
                      absence.type_absence === 'formation' ? 'bg-purple-100 text-purple-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {TYPES_ABSENCE[absence.type_absence]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gris-500">
                    {format(new Date(absence.date_debut), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gris-500">
                    {format(new Date(absence.date_fin), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gris-500 max-w-xs truncate">
                      {absence.motif || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => ouvrirModale(absence)}
                      className="text-bleu-ciel-600 hover:text-bleu-ciel-900 mr-3"
                      title="Modifier"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => ouvrirDialogSuppression(absence.id_absence)}
                      className="text-red-600 hover:text-red-900"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {absencesFiltrees.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gris-300 mx-auto mb-4" />
            <p className="text-gris-500">Aucune absence trouvée</p>
          </div>
        )}
      </div>

      {/* Modale d'ajout/modification */}
      {modaleOuverte && (
        <ModaleAbsence
          absence={absenceSelectionnee}
          agents={agents}
          onFermer={fermerModale}
          onSuccess={chargerDonnees}
        />
      )}

      {/* Dialog de confirmation de suppression */}
      <Dialog
        ouvert={dialogSuppression.ouvert}
        onFermer={() => setDialogSuppression({ ouvert: false, idAbsence: null })}
        titre="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cette absence ? Cette action est irréversible."
        type="confirm"
        labelConfirmer="Supprimer"
        labelAnnuler="Annuler"
        onConfirmer={supprimerAbsence}
        couleurConfirmer="rouge"
      />
    </div>
  );
}

export default GestionAbsences;

