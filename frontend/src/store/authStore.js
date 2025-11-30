import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Store Zustand pour la gestion de l'authentification
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      utilisateur: null,
      token: null,

      /**
       * Connecter un utilisateur
       */
      connexion: (utilisateur, token) => {
        set({ utilisateur, token });
        localStorage.setItem('token', token);
      },

      /**
       * Mettre à jour les informations de l'utilisateur
       */
      mettreAJourUtilisateur: (nouveauUtilisateur) => {
        const { utilisateur } = get();
        set({ utilisateur: { ...utilisateur, ...nouveauUtilisateur } });
      },

      /**
       * Déconnecter l'utilisateur
       */
      deconnexion: () => {
        set({ utilisateur: null, token: null });
        localStorage.removeItem('token');
      },

      /**
       * Vérifier si l'utilisateur est authentifié
       */
      estAuthentifie: () => {
        const { token } = get();
        return !!token;
      },

      /**
       * Vérifier si l'utilisateur est administrateur
       */
      estAdmin: () => {
        const { utilisateur } = get();
        return utilisateur?.role === 'administrateur';
      },

      /**
       * Obtenir le token
       */
      obtenirToken: () => {
        const { token } = get();
        return token;
      },
    }),
    {
      name: 'auth-storage',
      getStorage: () => localStorage,
    }
  )
);

