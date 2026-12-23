import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Formulaire from './Formulaire.jsx';

const UTILISATRICES = [
  { id: 'mariama', nom: 'Mariama Sow', role: 'TRESORIERE' },
  { id: 'aminata', nom: 'Aminata Fall', role: 'PRESIDENTE' },
  { id: 'awa', nom: 'Awa Diallo', role: 'MEMBRE' },
];

const fcfa = (n) => `${n.toLocaleString('fr-FR')} FCFA`;
const quand = (d) => new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

export default function App() {
  const [userId, setUserId] = useState('mariama');
  const user = UTILISATRICES.find((u) => u.id === userId);

  return (
    <>
      <header>
        <div>
          <h1>Caisse Sociale</h1>
          <p>Groupement « Femmes Espoir »</p>
        </div>
        <label>
          Rôle simulé
          <select value={userId} onChange={(e) => setUserId(e.target.value)}>
            {UTILISATRICES.map((u) => (
              <option key={u.id} value={u.id}>{u.role} — {u.nom}</option>
            ))}
          </select>
        </label>
      </header>
      {/* key : tout l'état est réinitialisé au changement de rôle (aucune donnée résiduelle) */}
      <Espace key={userId} user={user} />
    </>
  );
}

function Espace({ user }) {
  const estMembre = user.role === 'MEMBRE';
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try {
      const [tdb, epargnes, audit] = await Promise.all([
        api('/tableau-de-bord', user.id),
        api('/epargnes', user.id),
        estMembre ? [] : api('/audit', user.id),
      ]);
      setDonnees({ tdb, epargnes, audit });
      setErreur('');
    } catch (e) {
      setErreur(e.message);
    }
  }, [user.id, estMembre]);

  useEffect(() => { charger(); }, [charger]);

  if (!donnees) {
    return (
      <main>
        {erreur
          ? <p className="message erreur" role="alert">{erreur} <button onClick={charger}>Réessayer</button></p>
          : <p>Chargement…</p>}
      </main>
    );
  }

  const { tdb, epargnes, audit } = donnees;

  return (
    <main>
      {erreur && <p className="message erreur" role="alert">{erreur}</p>}

      <section className="kpis">
        {estMembre && <Kpi titre="Mon solde personnel" valeur={fcfa(tdb.soldePersonnel)} principal />}
        <Kpi titre="Solde global de la caisse" valeur={fcfa(tdb.soldeGlobal)} principal={!estMembre} />
        <Kpi titre={estMembre ? 'Mes cotisations' : 'Nombre de cotisations'} valeur={tdb.nombreCotisations} />
        <Kpi titre="Membres actives" valeur={tdb.nombreMembres} />
      </section>

      {user.role === 'TRESORIERE'
        ? <Formulaire userId={user.id} epargnes={epargnes} onSucces={charger} />
        : <TestBlocage userId={user.id} />}

      <Tableau
        titre={estMembre ? 'Mes cotisations' : 'Historique des épargnes'}
        colonnes={['Date', 'Membre', 'Montant', 'Référence', 'Libellé']}
        lignes={[...epargnes].reverse().map((e) => [
          quand(e.date), e.membre, fcfa(e.montant), e.referenceRecu, e.libelle,
        ])}
      />

      {!estMembre && (
        <Tableau
          titre="Journal d’audit"
          colonnes={['Horodatage', 'Qui', 'Action', 'Pour qui', 'Montant', 'Référence']}
          lignes={[...audit].reverse().map((a) => [
            quand(a.date), a.qui, 'Cotisation enregistrée', a.pourQui, fcfa(a.montant), a.referenceRecu,
          ])}
        />
      )}
    </main>
  );
}

function Kpi({ titre, valeur, principal }) {
  return (
    <article className={principal ? 'kpi principal' : 'kpi'}>
      <span>{titre}</span>
      <strong>{valeur}</strong>
    </article>
  );
}

// Démonstration de RM-02 : le serveur refuse, même si l'on contourne l'interface.
function TestBlocage({ userId }) {
  const [retour, setRetour] = useState('');
  async function tenter() {
    try {
      await api('/epargnes', userId, { membre: 'Awa Diallo', montant: 1000, referenceRecu: 'TEST-403' });
    } catch (e) {
      setRetour(`${e.status ?? ''} — ${e.message}`);
    }
  }
  return (
    <div className="blocage">
      <span>La saisie des cotisations est réservée à la Trésorière.</span>
      <button onClick={tenter}>Tester le blocage</button>
      {retour && <p className="message erreur" role="alert">{retour}</p>}
    </div>
  );
}

function Tableau({ titre, colonnes, lignes }) {
  return (
    <section className="carte">
      <h2>{titre}</h2>
      <div className="defilement">
        <table>
          <thead><tr>{colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {lignes.length === 0 && <tr><td colSpan={colonnes.length}>Aucune opération.</td></tr>}
            {lignes.map((ligne, i) => (
              <tr key={lignes.length - i}>{ligne.map((c, j) => <td key={j}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
