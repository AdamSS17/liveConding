// Logique métier : règles RM-01, RM-03, RM-04 (RM-02 est un middleware).
import { MEMBRES } from './store.js';
import { ValidationError, ForbiddenError } from './errors.js';

export const MONTANT_MAX = 5_000_000;

const texte = (v) => (typeof v === 'string' ? v.trim() : '');
const somme = (liste) => liste.reduce((total, e) => total + e.montant, 0);

export function validerCotisation(body = {}) {
  const membre = texte(body.membre);
  const referenceRecu = texte(body.referenceRecu).toUpperCase();
  const libelle = texte(body.libelle) || 'Cotisation régulière';
  const { montant } = body;

  if (!membre) throw new ValidationError('Le nom de la membre est obligatoire.');
  if (!MEMBRES.some((m) => m.nom === membre)) throw new ValidationError('Membre inconnue.');
  if (!Number.isInteger(montant) || montant <= 0 || montant > MONTANT_MAX) {
    throw new ValidationError('Le montant doit être un entier entre 1 et 5 000 000 FCFA.');
  }
  if (!referenceRecu) throw new ValidationError('La référence de reçu est obligatoire.');
  if (referenceRecu.length > 50) throw new ValidationError('Référence trop longue (50 caractères max).');
  if (libelle.length > 100) throw new ValidationError('Libellé trop long (100 caractères max).');

  return { membre, montant, referenceRecu, libelle };
}

export function createServices(store) {
  return {
    async enregistrer(body, user) {
      return store.addEpargne(validerCotisation(body), user.nom);
    },

    async lister(user, membreDemandee) {
      const toutes = await store.listEpargnes();
      if (user.role !== 'MEMBRE') {
        return membreDemandee ? toutes.filter((e) => e.membre === membreDemandee) : toutes;
      }
      if (membreDemandee && membreDemandee !== user.nom) {
        throw new ForbiddenError('Vous ne pouvez consulter que vos propres cotisations.');
      }
      return toutes.filter((e) => e.membre === user.nom);
    },

    async tableauDeBord(user) {
      const toutes = await store.listEpargnes();
      const miennes = toutes.filter((e) => e.membre === user.nom);
      const membre = user.role === 'MEMBRE';
      return {
        soldeGlobal: somme(toutes),
        nombreCotisations: membre ? miennes.length : toutes.length,
        nombreMembres: MEMBRES.length,
        ...(membre && { soldePersonnel: somme(miennes) }),
      };
    },

    async journalAudit() {
      return store.listAudit();
    },
  };
}
