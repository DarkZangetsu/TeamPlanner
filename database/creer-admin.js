/**
 * Script pour créer ou mettre à jour le compte administrateur
 * Utilisation: node creer-admin.js
 */

import bcrypt from 'bcrypt';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../backend/.env' });

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'planning',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function creerAdmin() {
  try {
    console.log('\n🔧 Création du compte administrateur...\n');

    const motDePasse = 'admin123';
    const hash = await bcrypt.hash(motDePasse, 10);

    // Supprimer l'ancien admin s'il existe
    await pool.query('DELETE FROM agents WHERE email = $1', ['admin@planning.fr']);

    // Créer le nouvel admin
    const resultat = await pool.query(
      `INSERT INTO agents (nom, prenom, email, mot_de_passe, qualifications, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_agent, nom, prenom, email, role`,
      ['Admin', 'Système', 'admin@planning.fr', hash, ['T', 'R', 'I'], 'administrateur']
    );

    console.log('✅ Compte administrateur créé avec succès!\n');
    console.log('📧 Email:', resultat.rows[0].email);
    console.log('🔑 Mot de passe:', motDePasse);
    console.log('👤 Rôle:', resultat.rows[0].role);
    console.log('\n');

    await pool.end();
    process.exit(0);
  } catch (erreur) {
    console.error('❌ Erreur lors de la création du compte:', erreur.message);
    await pool.end();
    process.exit(1);
  }
}

creerAdmin();

