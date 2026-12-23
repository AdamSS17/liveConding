-- Schéma cible pour la migration PostgreSQL (non utilisé au Sprint 1).
CREATE TABLE membres (
  id    TEXT PRIMARY KEY,
  nom   TEXT NOT NULL UNIQUE,
  role  TEXT NOT NULL CHECK (role IN ('TRESORIERE', 'PRESIDENTE', 'MEMBRE'))
);

CREATE TABLE epargnes (
  id             SERIAL PRIMARY KEY,
  membre_id      TEXT NOT NULL REFERENCES membres(id),
  montant        INTEGER NOT NULL CHECK (montant > 0 AND montant <= 5000000),
  reference_recu VARCHAR(50) NOT NULL,
  libelle        VARCHAR(100) NOT NULL,
  saisi_par      TEXT NOT NULL REFERENCES membres(id),
  date           TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_reference_recu UNIQUE (reference_recu)
);

-- Audit : insérer dans la même transaction que l'épargne,
-- et n'accorder à l'application que INSERT et SELECT sur cette table.
CREATE TABLE audit (
  id         SERIAL PRIMARY KEY,
  epargne_id INTEGER NOT NULL REFERENCES epargnes(id),
  action     TEXT NOT NULL,
  auteur_id  TEXT NOT NULL REFERENCES membres(id),
  date       TIMESTAMPTZ NOT NULL DEFAULT now()
);
