import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/api';
import toast from 'react-hot-toast';
import logo from '../assets/logo.jpeg';

function Connexion() {
  const navigate = useNavigate();
  const { connexion, estAuthentifie } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [chargement, setChargement] = useState(false);

  // Rediriger si déjà authentifié
  useEffect(() => {
    if (estAuthentifie()) {
      navigate('/tableau-de-bord');
    }
  }, [estAuthentifie, navigate]);

  const gererSoumission = async (e) => {
    e.preventDefault();
    
    if (!email || !motDePasse) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    setChargement(true);

    try {
      const reponse = await authService.connexion(email, motDePasse);
      const { token, utilisateur } = reponse.data;
      
      connexion(utilisateur, token);
      toast.success('Connexion réussie');
      navigate('/tableau-de-bord');
    } catch (erreur) {
      const message = erreur.response?.data?.erreur || 'Erreur de connexion';
      toast.error(message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bleu-ciel-400 via-bleu-ciel-500 to-bleu-ciel-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-lg mb-4 p-2">
            <img 
              src={logo} 
              alt="ASECNA Logo" 
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Planning ATC
          </h1>
          <p className="text-bleu-ciel-100">
            Gestion automatisée des plannings du personnel
          </p>
        </div>

        {/* Formulaire de connexion */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gris-800 mb-6">
            Connexion
          </h2>

          <form onSubmit={gererSoumission} className="space-y-6">
            {/* Champ email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gris-700 mb-2">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent transition-all"
                placeholder="votre.email@exemple.fr"
                disabled={chargement}
              />
            </div>

            {/* Champ mot de passe */}
            <div>
              <label htmlFor="motDePasse" className="block text-sm font-medium text-gris-700 mb-2">
                Mot de passe
              </label>
              <input
                id="motDePasse"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                className="w-full px-4 py-3 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent transition-all"
                placeholder="••••••••"
                disabled={chargement}
              />
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-bleu-ciel-500 hover:bg-bleu-ciel-600 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {chargement ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <span>Se connecter</span>
              )}
            </button>
          </form>

          {/* Informations de test */}
          <div className="mt-6 p-4 bg-bleu-ciel-50 rounded-lg">
            <p className="text-sm text-gris-600 mb-2 font-medium">
              Compte de test :
            </p>
            <p className="text-xs text-gris-500">
              Email : admin@planning.fr
              <br />
              Mot de passe : admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Connexion;

