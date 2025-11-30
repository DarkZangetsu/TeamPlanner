import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { agentsService } from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import ModaleAgent from '../components/agents/ModaleAgent';
import Dialog from '../components/common/Dialog';

function GestionAgents() {
  const { estAdmin } = useAuthStore();
  const [agents, setAgents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [filtreActif, setFiltreActif] = useState('tous');
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [agentSelectionne, setAgentSelectionne] = useState(null);
  const [dialogSuppression, setDialogSuppression] = useState({ ouvert: false, idAgent: null });

  useEffect(() => {
    chargerAgents();
  }, []);

  const chargerAgents = async () => {
    try {
      setChargement(true);
      const reponse = await agentsService.obtenirTous();
      setAgents(reponse.data.agents);
    } catch (erreur) {
      toast.error('Erreur lors du chargement des agents');
    } finally {
      setChargement(false);
    }
  };

  const ouvrirModale = (agent = null) => {
    setAgentSelectionne(agent);
    setModaleOuverte(true);
  };

  const fermerModale = () => {
    setAgentSelectionne(null);
    setModaleOuverte(false);
  };

  const ouvrirDialogSuppression = (id) => {
    setDialogSuppression({ ouvert: true, idAgent: id });
  };

  const supprimerAgent = async () => {
    const { idAgent } = dialogSuppression;
    if (!idAgent) return;

    try {
      await agentsService.supprimer(idAgent);
      toast.success('Agent désactivé avec succès');
      setDialogSuppression({ ouvert: false, idAgent: null });
      chargerAgents();
    } catch (erreur) {
      toast.error('Erreur lors de la désactivation de l\'agent');
    }
  };

  const agentsFiltres = agents.filter(agent => {
    const correspondRecherche = 
      agent.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      agent.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
      agent.email.toLowerCase().includes(recherche.toLowerCase());

    const correspondActif = 
      filtreActif === 'tous' ||
      (filtreActif === 'actifs' && agent.actif) ||
      (filtreActif === 'inactifs' && !agent.actif);

    return correspondRecherche && correspondActif;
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
          <h1 className="text-3xl font-bold text-gris-800">Gestion des agents</h1>
          <p className="text-gris-600 mt-2">
            {agentsFiltres.length} agent(s) trouvé(s)
          </p>
        </div>
        
        {estAdmin() && (
          <button
            onClick={() => ouvrirModale()}
            className="flex items-center space-x-2 px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Nouvel agent</span>
          </button>
        )}
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gris-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher par nom, prénom ou email..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
            />
          </div>

          {/* Filtres */}
          <div className="flex space-x-2">
            {['tous', 'actifs', 'inactifs'].map((filtre) => (
              <button
                key={filtre}
                onClick={() => setFiltreActif(filtre)}
                className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                  filtreActif === filtre
                    ? 'bg-bleu-ciel-500 text-white'
                    : 'bg-gris-100 text-gris-700 hover:bg-gris-200'
                }`}
              >
                {filtre}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tableau des agents */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gris-200">
            <thead className="bg-gris-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Nom complet
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Qualifications
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gris-500 uppercase tracking-wider">
                  Statut
                </th>
                {estAdmin() && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gris-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gris-200">
              {agentsFiltres.map((agent) => (
                <tr key={agent.id_agent} className="hover:bg-gris-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gris-900">
                      {agent.nom} {agent.prenom}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gris-500">{agent.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-1">
                      {agent.qualifications.map((qual) => (
                        <span
                          key={qual}
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            qual === 'T' ? 'bg-blue-100 text-blue-800' :
                            qual === 'R' ? 'bg-green-100 text-green-800' :
                            'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {qual}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      agent.actif 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {agent.actif ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  {estAdmin() && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => ouvrirModale(agent)}
                        className="text-bleu-ciel-600 hover:text-bleu-ciel-900 mr-3"
                        title="Modifier"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => ouvrirDialogSuppression(agent.id_agent)}
                        className="text-red-600 hover:text-red-900"
                        title="Désactiver"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {agentsFiltres.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gris-500">Aucun agent trouvé</p>
          </div>
        )}
      </div>

      {/* Modale d'ajout/modification */}
      {modaleOuverte && (
        <ModaleAgent
          agent={agentSelectionne}
          onFermer={fermerModale}
          onSuccess={chargerAgents}
        />
      )}

      {/* Dialog de confirmation de suppression */}
      <Dialog
        ouvert={dialogSuppression.ouvert}
        onFermer={() => setDialogSuppression({ ouvert: false, idAgent: null })}
        titre="Confirmer la désactivation"
        message="Êtes-vous sûr de vouloir désactiver cet agent ? Cette action peut être annulée plus tard."
        type="confirm"
        labelConfirmer="Désactiver"
        labelAnnuler="Annuler"
        onConfirmer={supprimerAgent}
        couleurConfirmer="rouge"
      />
    </div>
  );
}

export default GestionAgents;

