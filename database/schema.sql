-- Schéma de base de données pour l'application de gestion des plannings
-- PostgreSQL

-- Table des agents (contrôleurs aériens)
CREATE TABLE IF NOT EXISTS agents (
    id_agent SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    mot_de_passe VARCHAR(255), -- Pour l'authentification si nécessaire
    qualifications VARCHAR(10)[] NOT NULL, -- Tableau des qualifications: T, R, I
    actif BOOLEAN DEFAULT TRUE,
    role VARCHAR(50) DEFAULT 'utilisateur', -- 'administrateur' ou 'utilisateur'
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des absences
CREATE TABLE IF NOT EXISTS absences (
    id_absence SERIAL PRIMARY KEY,
    id_agent INTEGER NOT NULL REFERENCES agents(id_agent) ON DELETE CASCADE,
    type_absence VARCHAR(50) NOT NULL CHECK (type_absence IN ('conge', 'stage', 'formation', 'maladie')),
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    motif TEXT,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT dates_valides CHECK (date_fin >= date_debut)
);

-- Table des plannings
CREATE TABLE IF NOT EXISTS plannings (
    id_planning SERIAL PRIMARY KEY,
    mois INTEGER NOT NULL CHECK (mois BETWEEN 1 AND 12),
    annee INTEGER NOT NULL CHECK (annee >= 2020 AND annee <= 2100),
    statut VARCHAR(20) DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'valide', 'archive')),
    date_generation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(mois, annee)
);

-- Table des affectations (détail du planning)
CREATE TABLE IF NOT EXISTS affectations (
    id_affectation SERIAL PRIMARY KEY,
    id_planning INTEGER NOT NULL REFERENCES plannings(id_planning) ON DELETE CASCADE,
    id_agent INTEGER NOT NULL REFERENCES agents(id_agent) ON DELETE CASCADE,
    date_service DATE NOT NULL,
    quart VARCHAR(20) NOT NULL CHECK (quart IN ('matin', 'apres_midi', 'nuit')),
    position VARCHAR(1) NOT NULL CHECK (position IN ('T', 'R', 'I')),
    horaire_debut TIME NOT NULL,
    horaire_fin TIME NOT NULL,
    modifie_manuellement BOOLEAN DEFAULT FALSE,
    UNIQUE(id_agent, date_service, quart)
);

-- Table de l'historique des modifications des plannings
CREATE TABLE IF NOT EXISTS historique_plannings (
    id_historique SERIAL PRIMARY KEY,
    id_planning INTEGER REFERENCES plannings(id_planning) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    utilisateur VARCHAR(255) NOT NULL,
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details JSONB
);

-- Index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_absences_agent ON absences(id_agent);
CREATE INDEX IF NOT EXISTS idx_absences_dates ON absences(date_debut, date_fin);
CREATE INDEX IF NOT EXISTS idx_affectations_planning ON affectations(id_planning);
CREATE INDEX IF NOT EXISTS idx_affectations_agent ON affectations(id_agent);
CREATE INDEX IF NOT EXISTS idx_affectations_date ON affectations(date_service);
CREATE INDEX IF NOT EXISTS idx_historique_planning ON historique_plannings(id_planning);
CREATE INDEX IF NOT EXISTS idx_plannings_periode ON plannings(mois, annee);

-- Fonction pour mettre à jour automatiquement date_modification
CREATE OR REPLACE FUNCTION update_date_modification()
RETURNS TRIGGER AS $$
BEGIN
    NEW.date_modification = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour agents
CREATE TRIGGER trigger_agents_modification
BEFORE UPDATE ON agents
FOR EACH ROW
EXECUTE FUNCTION update_date_modification();

-- Trigger pour plannings
CREATE TRIGGER trigger_plannings_modification
BEFORE UPDATE ON plannings
FOR EACH ROW
EXECUTE FUNCTION update_date_modification();

-- Données de test (administrateur par défaut)
-- IMPORTANT: Le mot de passe doit être créé avec le script creer-admin.js
-- ou vous pouvez le faire manuellement avec un hash bcrypt valide

-- Agents de test
INSERT INTO agents (nom, prenom, email, qualifications) VALUES
    ('Dupont', 'Jean', 'jean.dupont@planning.fr', ARRAY['T', 'R']),
    ('Martin', 'Sophie', 'sophie.martin@planning.fr', ARRAY['T', 'R', 'I']),
    ('Bernard', 'Pierre', 'pierre.bernard@planning.fr', ARRAY['R', 'I']),
    ('Durand', 'Marie', 'marie.durand@planning.fr', ARRAY['T', 'I']),
    ('Petit', 'Luc', 'luc.petit@planning.fr', ARRAY['T', 'R', 'I']),
    ('Moreau', 'Julie', 'julie.moreau@planning.fr', ARRAY['R', 'I']),
    ('Simon', 'Marc', 'marc.simon@planning.fr', ARRAY['T', 'R']),
    ('Laurent', 'Emma', 'emma.laurent@planning.fr', ARRAY['I']),
    ('Lefevre', 'Thomas', 'thomas.lefevre@planning.fr', ARRAY['T', 'R', 'I']),
    ('Roux', 'Claire', 'claire.roux@planning.fr', ARRAY['R', 'I'])
ON CONFLICT DO NOTHING;

