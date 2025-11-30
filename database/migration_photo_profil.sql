-- Migration pour ajouter la colonne photo_profil à la table agents
-- Exécuter cette migration pour ajouter le support des photos de profil

ALTER TABLE agents 
ADD COLUMN IF NOT EXISTS photo_profil TEXT;

-- La colonne photo_profil stockera l'image en base64 ou une URL
-- Si NULL, aucune photo n'est définie

