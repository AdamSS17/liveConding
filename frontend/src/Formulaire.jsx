import { useState } from 'react';
import { api } from './api.js';

const MEMBRES = ['Mariama Sow', 'Aminata Fall', 'Awa Diallo', 'Fatou Ndiaye'];
const VIDE = { membre: '', montant: '', referenceRecu: '', libelle: 'Cotisation régulière' };
const TITRES = { 400: 'Saisie invalide (400)', 403: 'Action refusée (403)', 409: 'Reçu en doublon (409)' };

export default function Formulaire({ userId, epargnes, onSucces }) {
  const [champs, setChamps] = useState(VIDE);
  const [retour, setRetour] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const modifier = (e) => setChamps({ ...champs, [e.target.name]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    setEnvoi(true); // bloque le double clic ; le serveur reste le vrai garde-fou
    setRetour(null);
    try {
      const creee = await api('/epargnes', userId, {
        ...champs,
        montant: champs.montant === '' ? null : Number(champs.montant),
      });
      setRetour({ ok: true, texte: `Cotisation ${creee.referenceRecu} enregistrée pour ${creee.membre}.` });
      setChamps(VIDE);
      await onSucces();
    } catch (err) {
      const titre = TITRES[err.status];
      setRetour({ ok: false, texte: titre ? `${titre} : ${err.message}` : err.message });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <section className="carte">
      <h2>Enregistrer une cotisation</h2>
      {/* noValidate : on laisse le serveur répondre pour afficher ses erreurs */}
      <form onSubmit={soumettre} noValidate>
        <label>Membre
          <select name="membre" value={champs.membre} onChange={modifier}>
            <option value="">— Choisir —</option>
            {MEMBRES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Montant (FCFA)
          <input name="montant" type="number" min="1" max="5000000" step="1" value={champs.montant} onChange={modifier} />
        </label>
        <label>Référence du reçu
          <input
            name="referenceRecu"
            placeholder={`ex. REC-2026-${String(epargnes.length + 1).padStart(3, '0')}`}
            value={champs.referenceRecu}
            onChange={modifier}
          />
        </label>
        <label>Libellé
          <select name="libelle" value={champs.libelle} onChange={modifier}>
            <option>Cotisation régulière</option>
            <option>Épargne volontaire</option>
          </select>
        </label>
        <button disabled={envoi}>{envoi ? 'Envoi…' : 'Enregistrer'}</button>
      </form>
      {retour && (
        <p className={`message ${retour.ok ? 'succes' : 'erreur'}`} role="alert">{retour.texte}</p>
      )}
    </section>
  );
}
