// Store mémoire. Les méthodes sont asynchrones pour pouvoir le remplacer
// par PostgreSQL sans toucher aux services (voir ../schema.sql).
import { ConflictError } from './errors.js';

export const MEMBRES = Object.freeze([
  { id: 'mariama', nom: 'Mariama Sow', role: 'TRESORIERE' },
  { id: 'aminata', nom: 'Aminata Fall', role: 'PRESIDENTE' },
  { id: 'awa', nom: 'Awa Diallo', role: 'MEMBRE' },
  { id: 'fatou', nom: 'Fatou Ndiaye', role: 'MEMBRE' },
].map(Object.freeze));

const SEED = [
  { membre: 'Awa Diallo', montant: 10000, referenceRecu: 'REC-2026-001' },
  { membre: 'Fatou Ndiaye', montant: 15000, referenceRecu: 'REC-2026-002' },
  { membre: 'Awa Diallo', montant: 5000, referenceRecu: 'REC-2026-003', libelle: 'Épargne volontaire' },
];

export function createStore({ seed = true } = {}) {
  const epargnes = [];
  const audit = [];
  const references = new Set(); // équivalent de UNIQUE(reference_recu)

  function insert({ membre, montant, referenceRecu, libelle }, auteur) {
    // Aucun await entre la vérification et l'écriture : l'opération est atomique.
    if (references.has(referenceRecu)) {
      throw new ConflictError(`La référence ${referenceRecu} est déjà enregistrée.`);
    }
    const date = new Date().toISOString();
    const epargne = Object.freeze({
      id: epargnes.length + 1, membre, montant, referenceRecu, libelle,
      date, saisiPar: auteur,
    });
    references.add(referenceRecu);
    epargnes.push(epargne);
    audit.push(Object.freeze({
      id: audit.length + 1, date, action: 'COTISATION_ENREGISTREE',
      qui: auteur, pourQui: membre, montant, referenceRecu,
    }));
    return epargne;
  }

  if (seed) {
    for (const s of SEED) insert({ libelle: 'Cotisation régulière', ...s }, 'Mariama Sow');
  }

  return {
    async addEpargne(data, auteur) { return insert(data, auteur); },
    async listEpargnes() { return [...epargnes]; },
    async listAudit() { return [...audit]; },
  };
}
