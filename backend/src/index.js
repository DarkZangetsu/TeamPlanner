import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
// import rateLimit from 'express-rate-limit'; // Désactivé temporairement

// Import des routes
import routesAuth from './routes/routesAuth.js';
import routesAgents from './routes/routesAgents.js';
import routesAbsences from './routes/routesAbsences.js';
import routesPlannings from './routes/routesPlannings.js';

// Charger les variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares de sécurité
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

// Rate limiting - DÉSACTIVÉ
// const limiteur = rateLimit({
//     windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
//     max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
//     message: 'Trop de requêtes depuis cette adresse IP, veuillez réessayer plus tard.'
// });
// app.use('/api/', limiteur);

// Middlewares généraux
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', routesAuth);
app.use('/api/agents', routesAgents);
app.use('/api/absences', routesAbsences);
app.use('/api/plannings', routesPlannings);

// Route de test
app.get('/api/sante', (req, res) => {
    res.json({ message: 'API fonctionnelle', timestamp: new Date() });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({ 
        erreur: 'Route non trouvée',
        chemin: req.path 
    });
});

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
    console.error('Erreur:', err);
    res.status(err.status || 500).json({
        erreur: err.message || 'Erreur interne du serveur',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    console.log(`📝 Environnement: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 URL: http://localhost:${PORT}`);
});

export default app;

