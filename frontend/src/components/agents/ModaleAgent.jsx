import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { agentsService } from '../../services/api';
import toast from 'react-hot-toast';

function ModaleAgent({ agent, onFermer, onSuccess }) {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    qualifications: [],
    motDePasse: '',
    actif: true,
  });
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    if (agent) {
      setFormData({
        nom: agent.nom,
        prenom: agent.prenom,
        email: agent.email,
        qualifications: agent.qualifications,
        actif: agent.actif,
        motDePasse: '',
      });
    }
  }, [agent]);

  const gererChangement = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleQualification = (qual) => {
    setFormData(prev => ({
      ...prev,
      qualifications: prev.qualifications.includes(qual)
        ? prev.qualifications.filter(q => q !== qual)
        : [...prev.qualifications, qual]
    }));
  };

  const gererSoumission = async (e) => {
    e.preventDefault();

    if (!formData.nom || !formData.prenom || !formData.email) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (formData.qualifications.length === 0) {
      toast.error('Veuillez sélectionner au moins une qualification');
      return;
    }

    setChargement(true);

    try {
      if (agent) {
        // Modification
        await agentsService.modifier(agent.id_agent, formData);
        toast.success('Agent modifié avec succès');
      } else {
        // Ajout
        if (!formData.motDePasse) {
          toast.error('Le mot de passe est requis pour un nouvel agent');
          setChargement(false);
          return;
        }
        await agentsService.ajouter(formData);
        toast.success('Agent ajouté avec succès');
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
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b border-gris-200">
          <h2 className="text-xl font-bold text-gris-800">
            {agent ? 'Modifier l\'agent' : 'Nouvel agent'}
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
          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Nom *
            </label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            />
          </div>

          {/* Prénom */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Prénom *
            </label>
            <input
              type="text"
              name="prenom"
              value={formData.prenom}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={gererChangement}
              className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
              required
            />
          </div>

          {/* Mot de passe */}
          {!agent && (
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-2">
                Mot de passe *
              </label>
              <input
                type="password"
                name="motDePasse"
                value={formData.motDePasse}
                onChange={gererChangement}
                className="w-full px-3 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                required={!agent}
                minLength={6}
              />
            </div>
          )}

          {/* Qualifications */}
          <div>
            <label className="block text-sm font-medium text-gris-700 mb-2">
              Qualifications *
            </label>
            <div className="flex space-x-2">
              {['T', 'R', 'I'].map((qual) => (
                <button
                  key={qual}
                  type="button"
                  onClick={() => toggleQualification(qual)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    formData.qualifications.includes(qual)
                      ? qual === 'T' ? 'bg-blue-500 text-white' :
                        qual === 'R' ? 'bg-green-500 text-white' :
                        'bg-purple-500 text-white'
                      : 'bg-gris-100 text-gris-700 hover:bg-gris-200'
                  }`}
                >
                  {qual}
                </button>
              ))}
            </div>
            <p className="text-xs text-gris-500 mt-1">
              T: Tour de contrôle | R: Approche | I: En route
            </p>
          </div>

          {/* Statut actif */}
          {agent && (
            <div className="flex items-center">
              <input
                type="checkbox"
                name="actif"
                id="actif"
                checked={formData.actif}
                onChange={gererChangement}
                className="w-4 h-4 text-bleu-ciel-500 border-gris-300 rounded focus:ring-bleu-ciel-500"
              />
              <label htmlFor="actif" className="ml-2 text-sm text-gris-700">
                Agent actif
              </label>
            </div>
          )}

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

export default ModaleAgent;

