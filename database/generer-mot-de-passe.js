/**
 * Script pour générer un hash bcrypt d'un mot de passe
 * Utilisation: node generer-mot-de-passe.js
 */

import bcrypt from 'bcrypt';

const motDePasse = 'admin123';
const saltRounds = 10;

bcrypt.hash(motDePasse, saltRounds, (err, hash) => {
  if (err) {
    console.error('Erreur lors du hashage:', err);
    process.exit(1);
  }
  
  console.log('\n=================================');
  console.log('Hash généré pour le mot de passe:', motDePasse);
  console.log('=================================');
  console.log(hash);
  console.log('=================================\n');
  
  // Vérification
  bcrypt.compare(motDePasse, hash, (err, result) => {
    if (result) {
      console.log(' Vérification réussie - Le hash est valide\n');
    } else {
      console.log(' Erreur de vérification\n');
    }
  });
});

