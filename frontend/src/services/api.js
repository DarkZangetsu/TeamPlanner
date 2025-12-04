import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Créer une instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (erreur) => {
    return Promise.reject(erreur);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (erreur) => {
    if (erreur.response) {
      const { status, data } = erreur.response;

      // Token expiré ou invalide
      if (status === 401) {
        const code = data?.code || 'UNKNOWN';
        
        // Ne rediriger que si le token est vraiment expiré ou invalide
        // Pas pour les erreurs de token manquant (peut être une requête de vérification)
        if (code === 'TOKEN_EXPIRE' || code === 'TOKEN_INVALIDE') {
          localStorage.removeItem('token');
          // Ne rediriger que si on n'est pas déjà sur la page de connexion
          if (window.location.pathname !== '/connexion') {
            window.location.href = '/connexion';
            toast.error('Session expirée. Veuillez vous reconnecter.');
          }
        } else if (code === 'TOKEN_MANQUANT') {
          // Token manquant - peut être normal pour certaines requêtes
          console.warn('Token manquant pour la requête:', erreur.config?.url);
        }
      } else if (status === 403) {
        toast.error('Accès refusé');
      } else if (status === 404) {
        toast.error('Ressource non trouvée');
      } else if (status >= 500) {
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
      }
    } else if (erreur.request) {
      toast.error('Impossible de contacter le serveur');
    }

    return Promise.reject(erreur);
  }
);

/**
 * Service d'authentification
 */
export const authService = {
  connexion: (email, motDePasse) =>
    api.post('/auth/connexion', { email, motDePasse }),

  deconnexion: () =>
    api.post('/auth/deconnexion'),

  verifierSession: () =>
    api.get('/auth/verifier'),

  obtenirProfil: () =>
    api.get('/auth/profil'),

  modifierProfil: (donnees) =>
    api.put('/auth/profil', donnees),

  modifierMotDePasse: (motDePasseActuel, nouveauMotDePasse) =>
    api.put('/auth/mot-de-passe', { motDePasseActuel, nouveauMotDePasse }),
};

/**
 * Service de gestion des agents
 */
export const agentsService = {
  obtenirTous: (params) =>
    api.get('/agents', { params }),

  obtenirParId: (id) =>
    api.get(`/agents/${id}`),

  obtenirDisponibles: (params) =>
    api.get('/agents/disponibles', { params }),

  obtenirDisponiblesPourAffectation: (params) =>
    api.get('/agents/disponibles/affectation', { params }),

  ajouter: (agent) =>
    api.post('/agents', agent),

  modifier: (id, agent) =>
    api.put(`/agents/${id}`, agent),

  supprimer: (id) =>
    api.delete(`/agents/${id}`),
};

/**
 * Service de gestion des absences
 */
export const absencesService = {
  obtenirTous: (params) =>
    api.get('/absences', { params }),

  obtenirParId: (id) =>
    api.get(`/absences/${id}`),

  obtenirParAgent: (idAgent) =>
    api.get(`/absences/agent/${idAgent}`),

  ajouter: (absence) =>
    api.post('/absences', absence),

  importer: (absences) =>
    api.post('/absences/importer', { absences }),

  modifier: (id, absence) =>
    api.put(`/absences/${id}`, absence),

  supprimer: (id) =>
    api.delete(`/absences/${id}`),
};

/**
 * Service de gestion des plannings
 */
export const planningsService = {
  obtenirTous: (params) =>
    api.get('/plannings/liste/tous', { params }),

  obtenirParPeriode: (mois, annee) =>
    api.get(`/plannings/${mois}/${annee}`),

  obtenirParId: (id) =>
    api.get(`/plannings/${id}`),

  generer: (mois, annee, continuerDuPrecedent = true) =>
    api.post('/plannings/generer', { mois, annee, continuerDuPrecedent }),

  creer: (mois, annee) =>
    api.post('/plannings/creer', { mois, annee }),

  ajouterAffectation: (idPlanning, affectation) =>
    api.post(`/plannings/${idPlanning}/affectation`, affectation),

  modifierAffectation: (idPlanning, idAffectation, modifications) =>
    api.put(`/plannings/${idPlanning}/affectation/${idAffectation}`, modifications),

  supprimerAffectation: (idPlanning, idAffectation) =>
    api.delete(`/plannings/${idPlanning}/affectation/${idAffectation}`),

  regenerer: (idPlanning, dateDebut) =>
    api.post(`/plannings/${idPlanning}/regenerer`, { dateDebut }),

  valider: (idPlanning) =>
    api.put(`/plannings/${idPlanning}/valider`),

  obtenirHistorique: (idPlanning, params) =>
    api.get(`/plannings/historique/${idPlanning}`, { params }),
};

export default api;

