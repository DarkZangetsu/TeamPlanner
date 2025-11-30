import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

function Header() {
  const navigate = useNavigate();
  const { utilisateur, deconnexion } = useAuthStore();

  const gererDeconnexion = () => {
    deconnexion();
    toast.success('Déconnexion réussie');
    navigate('/connexion');
  };

  return (
    <header className="bg-white border-b border-gris-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Titre de la page ou breadcrumb */}
        <div>
          <h2 className="text-2xl font-bold text-gris-800">
            Bienvenue, {utilisateur?.prenom || 'Utilisateur'}
          </h2>
        </div>

        {/* Actions utilisateur */}
        <div className="flex items-center space-x-4">
          {/* Informations utilisateur */}
          <div className="flex items-center space-x-3 px-4 py-2 bg-gris-50 rounded-lg">
            {utilisateur?.photo_profil ? (
              <img
                src={utilisateur.photo_profil}
                alt={`${utilisateur?.nom} ${utilisateur?.prenom}`}
                className="w-10 h-10 rounded-full object-cover border-2 border-bleu-ciel-500"
              />
            ) : (
              <div className="bg-bleu-ciel-500 p-2 rounded-full">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gris-800">
                {utilisateur?.nom} {utilisateur?.prenom}
              </p>
              <p className="text-xs text-gris-500">
                {utilisateur?.role === 'administrateur' ? 'Administrateur' : 'Utilisateur'}
              </p>
            </div>
          </div>

          {/* Bouton de déconnexion */}
          <button
            onClick={gererDeconnexion}
            className="flex items-center space-x-2 px-4 py-2 text-gris-700 hover:text-bleu-ciel-500 hover:bg-gris-50 rounded-lg transition-colors"
            title="Déconnexion"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;

