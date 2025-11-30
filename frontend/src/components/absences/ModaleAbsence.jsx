import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { absencesService } from '../../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const TYPES_ABSENCE = [
  { valeur: 'conge', libelle: 'Congé' },
  { valeur: 'stage', libelle: 'Stage' },
  { valeur: 'formation', libelle: 'Formation' },
  { valeur: 'maladie', libelle: 'Maladie' },
];

function ModaleAbsence({ absence, agents, onFermer, onSuccess }) {
  const [formData, setFormData] = useState({
    idAgent: '',
    typeAbsence: 'conge',
    dateDebut: format(new Date(), 'yyyy-MM-dd'),
    dateFin: format(new Date(), 'yyyy-MM-dd'),
    motif: '',
  });
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    if (absence) {
      setFormData({
        idAgent: absence.id_agent,
        typeAbsence: absence.type_absence,
        dateDebut: format(new Date(absence.date_debut), 'yyyy-MM-dd'),
        dateFin: format(new Date(absence.date_fin), 'yyyy-MM-dd'),
        motif: absence.motif || '',
      });
    }
  }, [absence]);

  const gererChangement = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const gererSoumission = async (e) => {
    e.preventDefault();

    if (!formData.idAgent || !formData.typeAbsence || !formData.dateDebut || !formData.dateFin) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (new Date(formData.dateFin) < new Date(formData.dateDebut)) {
      toast.error('La date de fin doit être postérieure ou égale à la date de début');
      return;
    }

    setChargement(true);

    try {
      if (absence) {
        // Modification
        await absencesService.modifier(absence.id_absence, formData);
        toast.success('Absence modifiée avec succès');
      } else {
        // Ajout
        await absencesService.ajouter(formData);
        toast.success('Absence ajoutée avec succès');
      }
      
      onSuccess();
      onFermer();
    } catch (erreur) {
      const message = erreur.response?.data?.erreur || 'Erreur lors de l\'enregistrement';
      toast.error(message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b border-gris-200">
          <h2 className="text-xl font-bold text-gris-800">
            {absence ? 'Modifier l\'absence' : 'Nouvelle absence'}
          </h2>
          <button
            onClick={onFermer}
            className="text-gris-400 hover:text-gris-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={gererSoumission} className="p-6 space-y-4">
          {/* Agent */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Agent *
            </label>
            <select
              name="idAgent"
              value={formData.idAgent}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
              disabled={!!absence}
            >
              <option value="">Sélectionner un agent</option>
              {agents.filter(a => a.actif).map((agent) => (
                <option key={agent.id_agent} value={agent.id_agent}>
                  {agent.nom} {agent.prenom}
                </option>
              ))}
            </select>
          </div>

          {/* Type d'absence */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Type d'absence *
            </label>
            <select
              name="typeAbsence"
              value={formData.typeAbsence}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            >
              {TYPES_ABSENCE.map((type) => (
                <option key={type.valeur} value={type.valeur}>
                  {type.libelle}
                </option>
              ))}
            </select>
          </div>

          {/* Date de début */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Date de début *
            </label>
            <input
              type="date"
              name="dateDebut"
              value={formData.dateDebut}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            />
          </div>

          {/* Date de fin */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Date de fin *
            </label>
            <input
              type="date"
              name="dateFin"
              value={formData.dateFin}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            />
          </div>

          {/* Motif */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Motif
            </label>
            <textarea
              name="motif"
              value={formData.motif}
              onChange={gererChangement}
              rows={3}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              placeholder="Motif de l'absence (optionnel)"
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onFermer}
              className="px-4 py-2 text-gris-700 hover:bg-gris-100 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={chargement}
              className="px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors disabled:opacity-50"
            >
              {chargement ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModaleAbsence;

