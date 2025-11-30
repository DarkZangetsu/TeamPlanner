import React from 'react';
import { X, AlertTriangle, Info, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Composant Dialog personnalisé réutilisable
 * 
 * @param {boolean} ouvert - État d'ouverture de la dialog
 * @param {function} onFermer - Fonction appelée lors de la fermeture
 * @param {string} titre - Titre de la dialog
 * @param {string} message - Message principal
 * @param {string} type - Type de dialog: 'confirm', 'alert', 'info', 'success', 'warning'
 * @param {string} labelConfirmer - Texte du bouton de confirmation (défaut: 'Confirmer')
 * @param {string} labelAnnuler - Texte du bouton d'annulation (défaut: 'Annuler')
 * @param {function} onConfirmer - Fonction appelée lors de la confirmation
 * @param {boolean} afficherAnnuler - Afficher le bouton annuler (défaut: true pour confirm, false pour alert)
 * @param {string} couleurConfirmer - Couleur du bouton de confirmation (défaut: 'bleu-ciel')
 */
function Dialog({
  ouvert,
  onFermer,
  titre,
  message,
  type = 'confirm',
  labelConfirmer = 'Confirmer',
  labelAnnuler = 'Annuler',
  onConfirmer,
  afficherAnnuler = null,
  couleurConfirmer = 'bleu-ciel'
}) {
  if (!ouvert) return null;

  // Déterminer si on affiche le bouton annuler
  const afficherBoutonAnnuler = afficherAnnuler !== null 
    ? afficherAnnuler 
    : (type === 'confirm');

  // Configuration des icônes et couleurs selon le type
  const configType = {
    confirm: {
      icone: AlertTriangle,
      couleurIcone: 'text-orange-500',
      couleurBouton: couleurConfirmer === 'rouge' ? 'red' : 'bleu-ciel',
      bgIcone: 'bg-orange-50'
    },
    alert: {
      icone: AlertCircle,
      couleurIcone: 'text-red-500',
      couleurBouton: 'red',
      bgIcone: 'bg-red-50'
    },
    info: {
      icone: Info,
      couleurIcone: 'text-blue-500',
      couleurBouton: 'bleu-ciel',
      bgIcone: 'bg-blue-50'
    },
    success: {
      icone: CheckCircle,
      couleurIcone: 'text-green-500',
      couleurBouton: 'green',
      bgIcone: 'bg-green-50'
    },
    warning: {
      icone: AlertTriangle,
      couleurIcone: 'text-yellow-500',
      couleurBouton: 'yellow',
      bgIcone: 'bg-yellow-50'
    }
  };

  const config = configType[type] || configType.confirm;
  const Icone = config.icone;

  const handleConfirmer = () => {
    if (onConfirmer) {
      onConfirmer();
    }
    onFermer();
  };

  const getCouleurBouton = () => {
    const couleurs = {
      'bleu-ciel': 'bg-bleu-ciel-500 hover:bg-bleu-ciel-600',
      'red': 'bg-red-500 hover:bg-red-600',
      'green': 'bg-green-500 hover:bg-green-600',
      'yellow': 'bg-yellow-500 hover:bg-yellow-600'
    };
    return couleurs[config.couleurBouton] || couleurs['bleu-ciel'];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full transform transition-all">
        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b border-gris-200">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${config.bgIcone}`}>
              <Icone className={`w-6 h-6 ${config.couleurIcone}`} />
            </div>
            <h2 className="text-xl font-bold text-gris-800">
              {titre}
            </h2>
          </div>
          <button
            onClick={onFermer}
            className="text-gris-400 hover:text-gris-600 transition-colors p-1 hover:bg-gris-100 rounded-lg"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message */}
        <div className="p-6">
          <p className="text-gris-700 whitespace-pre-line">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gris-200 bg-gris-50 rounded-b-lg">
          {afficherBoutonAnnuler && (
            <button
              onClick={onFermer}
              className="px-4 py-2 text-gris-700 bg-white border border-gris-300 rounded-lg hover:bg-gris-50 transition-colors font-medium"
            >
              {labelAnnuler}
            </button>
          )}
          <button
            onClick={handleConfirmer}
            className={`px-4 py-2 text-white rounded-lg transition-colors font-medium ${getCouleurBouton()}`}
          >
            {labelConfirmer}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dialog;

