-- Migration pour mettre à jour la contrainte d'année dans la table plannings
-- Permet d'accepter les années 2020-2100 au lieu de seulement >= 2024

-- Supprimer l'ancienne contrainte
ALTER TABLE plannings DROP CONSTRAINT IF EXISTS plannings_annee_check;

-- Ajouter la nouvelle contrainte
ALTER TABLE plannings ADD CONSTRAINT plannings_annee_check 
    CHECK (annee >= 2020 AND annee <= 2100);

-- Vérification
SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'plannings'::regclass
AND conname = 'plannings_annee_check';

