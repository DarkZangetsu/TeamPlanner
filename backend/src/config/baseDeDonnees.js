import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Configuration de la connexion PostgreSQL
const configPool = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'planning',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    max: 20, // Nombre maximum de connexions dans le pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
};

const pool = new Pool(configPool);

// Gestion des erreurs de connexion
pool.on('error', (err) => {
    console.error('Erreur inattendue du client PostgreSQL', err);
    process.exit(-1);
});

// Test de connexion
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Erreur de connexion à la base de données:', err.message);
    } else {
        console.log('✅ Connexion à la base de données établie');
    }
});

/**
 * Exécute une requête SQL
 * @param {string} texte - Requête SQL
 * @param {Array} params - Paramètres de la requête
 * @returns {Promise} Résultat de la requête
 */
export const requete = async (texte, params) => {
    const debut = Date.now();
    try {
        const resultat = await pool.query(texte, params);
        const duree = Date.now() - debut;
        console.log('Requête exécutée', { texte, duree, lignes: resultat.rowCount });
        return resultat;
    } catch (erreur) {
        console.error('Erreur lors de l\'exécution de la requête:', erreur);
        throw erreur;
    }
};

/**
 * Obtient un client du pool pour les transactions
 * @returns {Promise} Client PostgreSQL
 */
export const obtenirClient = () => {
    return pool.connect();
};

export default pool;

