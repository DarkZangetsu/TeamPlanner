import React, { useState, useEffect, useRef } from 'react';
import { User, Calendar, Info, Edit2, Save, X, Camera, Lock, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/api';
import toast from 'react-hot-toast';

function Parametres() {
  const { utilisateur, mettreAJourUtilisateur } = useAuthStore();
  const [profil, setProfil] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [modificationProfil, setModificationProfil] = useState(false);
  const [modificationMotDePasse, setModificationMotDePasse] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    photoProfil: null
  });
  const [motDePasseData, setMotDePasseData] = useState({
    motDePasseActuel: '',
    nouveauMotDePasse: '',
    confirmerMotDePasse: ''
  });
  const [chargementSauvegarde, setChargementSauvegarde] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    chargerProfil();
  }, []);

  const chargerProfil = async () => {
    try {
      setChargement(true);
      const reponse = await authService.obtenirProfil();
      setProfil(reponse.data);
      setFormData({
        nom: reponse.data.nom || '',
        prenom: reponse.data.prenom || '',
        email: reponse.data.email || '',
        photoProfil: reponse.data.photo_profil || null
      });
    } catch (erreur) {
      console.error('Erreur lors du chargement du profil:', erreur);
      toast.error('Erreur lors du chargement du profil');
    } finally {
      setChargement(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifier la taille (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('L\'image ne doit pas dépasser 2MB');
      return;
    }

    // Vérifier le type
    if (!file.type.startsWith('image/')) {
      toast.error('Le fichier doit être une image');
      return;
    }

    // Convertir en base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, photoProfil: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const sauvegarderProfil = async () => {
    try {
      setChargementSauvegarde(true);
      const reponse = await authService.modifierProfil(formData);
      
      // Mettre à jour le store
      mettreAJourUtilisateur({
        nom: reponse.data.utilisateur.nom,
        prenom: reponse.data.utilisateur.prenom,
        email: reponse.data.utilisateur.email,
        photo_profil: reponse.data.utilisateur.photo_profil
      });
      
      setProfil(reponse.data.utilisateur);
      setModificationProfil(false);
      toast.success('Profil modifié avec succès');
    } catch (erreur) {
      console.error('Erreur lors de la modification du profil:', erreur);
      toast.error(erreur.response?.data?.erreur || 'Erreur lors de la modification du profil');
    } finally {
      setChargementSauvegarde(false);
    }
  };

  const sauvegarderMotDePasse = async () => {
    if (motDePasseData.nouveauMotDePasse !== motDePasseData.confirmerMotDePasse) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      setChargementSauvegarde(true);
      await authService.modifierMotDePasse(
        motDePasseData.motDePasseActuel,
        motDePasseData.nouveauMotDePasse
      );
      
      setMotDePasseData({
        motDePasseActuel: '',
        nouveauMotDePasse: '',
        confirmerMotDePasse: ''
      });
      setModificationMotDePasse(false);
      toast.success('Mot de passe modifié avec succès');
    } catch (erreur) {
      console.error('Erreur lors de la modification du mot de passe:', erreur);
      toast.error(erreur.response?.data?.erreur || 'Erreur lors de la modification du mot de passe');
    } finally {
      setChargementSauvegarde(false);
    }
  };

  const annulerModification = () => {
    setFormData({
      nom: profil?.nom || '',
      prenom: profil?.prenom || '',
      email: profil?.email || '',
      photoProfil: profil?.photo_profil || null
    });
    setModificationProfil(false);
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
        <h1 className="text-3xl font-bold text-gris-800">Paramètres</h1>
        <p className="text-gris-600 mt-2">
          Configuration et informations de l'application
        </p>
      </div>

      {/* Profil utilisateur */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gris-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <User className="w-6 h-6 text-bleu-ciel-500" />
              <h2 className="text-xl font-bold text-gris-800">Profil utilisateur</h2>
            </div>
            {!modificationProfil && (
              <button
                onClick={() => setModificationProfil(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                <span>Modifier</span>
              </button>
            )}
          </div>
        </div>
        <div className="p-6 space-y-6">
          {/* Photo de profil */}
          <div className="flex items-center space-x-6">
            <div className="relative">
              {formData.photoProfil ? (
                <img
                  src={formData.photoProfil}
                  alt="Photo de profil"
                  className="w-24 h-24 rounded-full object-cover border-4 border-bleu-ciel-200"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-bleu-ciel-100 flex items-center justify-center border-4 border-bleu-ciel-200">
                  <User className="w-12 h-12 text-bleu-ciel-500" />
                </div>
              )}
              {modificationProfil && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-bleu-ciel-500 text-white rounded-full hover:bg-bleu-ciel-600 transition-colors shadow-lg"
                  title="Changer la photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            <div>
              <p className="font-medium text-gris-800">
                {profil?.nom} {profil?.prenom}
              </p>
              <p className="text-sm text-gris-500">{profil?.email}</p>
              {modificationProfil && (
                <p className="text-xs text-gris-400 mt-1">
                  Cliquez sur l'icône appareil photo pour changer votre photo
                </p>
              )}
            </div>
          </div>

          {/* Formulaire de modification */}
          {modificationProfil ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gris-700 mb-1">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gris-700 mb-1">
                    Prénom
                  </label>
                  <input
                    type="text"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gris-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={sauvegarderProfil}
                  disabled={chargementSauvegarde}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  {chargementSauvegarde ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Sauvegarder</span>
                </button>
                <button
                  onClick={annulerModification}
                  disabled={chargementSauvegarde}
                  className="flex items-center space-x-2 px-4 py-2 bg-gris-200 text-gris-700 rounded-lg hover:bg-gris-300 transition-colors disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                  <span>Annuler</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gris-700 mb-1">
                  Nom
                </label>
                <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                  {profil?.nom}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gris-700 mb-1">
                  Prénom
                </label>
                <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                  {profil?.prenom}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gris-700 mb-1">
                  Email
                </label>
                <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                  {profil?.email}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gris-700 mb-1">
                  Rôle
                </label>
                <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                  {profil?.role === 'administrateur' ? 'Administrateur' : 'Utilisateur'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modification du mot de passe */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gris-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Lock className="w-6 h-6 text-bleu-ciel-500" />
              <h2 className="text-xl font-bold text-gris-800">Sécurité</h2>
            </div>
            {!modificationMotDePasse && (
              <button
                onClick={() => setModificationMotDePasse(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-bleu-ciel-500 text-white rounded-lg hover:bg-bleu-ciel-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                <span>Modifier le mot de passe</span>
              </button>
            )}
          </div>
        </div>
        {modificationMotDePasse ? (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-1">
                Mot de passe actuel
              </label>
              <input
                type="password"
                value={motDePasseData.motDePasseActuel}
                onChange={(e) => setMotDePasseData({ ...motDePasseData, motDePasseActuel: e.target.value })}
                className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                placeholder="Entrez votre mot de passe actuel"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-1">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                value={motDePasseData.nouveauMotDePasse}
                onChange={(e) => setMotDePasseData({ ...motDePasseData, nouveauMotDePasse: e.target.value })}
                className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                placeholder="Entrez votre nouveau mot de passe (min. 6 caractères)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-1">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type="password"
                value={motDePasseData.confirmerMotDePasse}
                onChange={(e) => setMotDePasseData({ ...motDePasseData, confirmerMotDePasse: e.target.value })}
                className="w-full px-4 py-2 border border-gris-300 rounded-lg focus:ring-2 focus:ring-bleu-ciel-500 focus:border-transparent"
                placeholder="Confirmez votre nouveau mot de passe"
              />
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={sauvegarderMotDePasse}
                disabled={chargementSauvegarde}
                className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {chargementSauvegarde ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Sauvegarder</span>
              </button>
              <button
                onClick={() => {
                  setModificationMotDePasse(false);
                  setMotDePasseData({
                    motDePasseActuel: '',
                    nouveauMotDePasse: '',
                    confirmerMotDePasse: ''
                  });
                }}
                disabled={chargementSauvegarde}
                className="flex items-center space-x-2 px-4 py-2 bg-gris-200 text-gris-700 rounded-lg hover:bg-gris-300 transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                <span>Annuler</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <p className="text-gris-600">
              Votre mot de passe est sécurisé. Cliquez sur "Modifier le mot de passe" pour le changer.
            </p>
          </div>
        )}
      </div>

      {/* Informations sur le système */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gris-200">
          <div className="flex items-center space-x-3">
            <Info className="w-6 h-6 text-bleu-ciel-500" />
            <h2 className="text-xl font-bold text-gris-800">Informations système</h2>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-1">
                Version de l'application
              </label>
              <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                1.0.0
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gris-700 mb-1">
                Environnement
              </label>
              <div className="px-4 py-2 bg-gris-50 rounded-lg text-gris-800">
                Production
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Règles métier */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gris-200">
          <div className="flex items-center space-x-3">
            <Calendar className="w-6 h-6 text-bleu-ciel-500" />
            <h2 className="text-xl font-bold text-gris-800">Règles de génération des plannings</h2>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="font-medium text-gris-800 mb-2">Effectifs requis par quart</h3>
            <div className="space-y-2 text-sm text-gris-600">
              <div className="flex items-center justify-between p-2 bg-gris-50 rounded">
                <span>Matin (06h00-12h30)</span>
                <span className="font-medium">2T, 2R, 3I</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gris-50 rounded">
                <span>Après-midi (12h30-18h30)</span>
                <span className="font-medium">2T, 2R, 3I</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gris-50 rounded">
                <span>Nuit (18h30-06h00)</span>
                <span className="font-medium">2T, 2R, 4I</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-gris-800 mb-2">Règles de rotation</h3>
            <ul className="space-y-2 text-sm text-gris-600 list-disc list-inside">
              <li>Schéma normal : Après-midi (J) → Matin (J+1) → Nuit (J+1 ou J+2)</li>
              <li>Après un quart de nuit : 2 jours de repos obligatoires</li>
              <li>Reprise après repos : Toujours par un après-midi (J+5)</li>
              <li>Possibilité de quart de nuit isolé pour combler l'effectif</li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium text-gris-800 mb-2">Qualifications</h3>
            <div className="space-y-2 text-sm text-gris-600">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-medium">T</span>
                <span>Tour de contrôle</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded font-medium">R</span>
                <span>Approche (Radar)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded font-medium">I</span>
                <span>En route (Information)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Parametres;

