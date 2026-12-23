# Caisse Sociale « Femmes Espoir » — Sprint 1 (MVP)

React (Vite) + Node.js (Express) + store mémoire. Node 20.19 ou plus récent.

## Démarrer (deux terminaux)

```bash
cd backend && npm install && npm start      # http://localhost:3001
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Tests : `cd backend && npm test`

Les données sont en mémoire : redémarrer le backend remet les 3 cotisations d'exemple (30 000 FCFA).

## Architecture

| Fichier | Rôle |
|---|---|
| `backend/src/app.js` | Routes HTTP, CORS, gestion des erreurs |
| `backend/src/auth.js` | Identification simulée et RBAC |
| `backend/src/services.js` | Règles métier et isolation (ABAC) |
| `backend/src/store.js` | Stockage mémoire, anti-doublon, audit |
| `backend/schema.sql` | Cible PostgreSQL |

## API

L'en-tête `x-user-id` (`mariama`, `aminata`, `awa`, `fatou`) simule la connexion.

| Route | Accès |
|---|---|
| `GET /api/tableau-de-bord` | Toutes (solde personnel pour une MEMBRE) |
| `GET /api/epargnes` | Toutes (une MEMBRE ne reçoit que les siennes) |
| `POST /api/epargnes` | TRESORIERE |
| `GET /api/audit` | TRESORIERE, PRESIDENTE |

Codes : 200, 201, 400, 401 (utilisatrice inconnue), 403, 409.

## Choix d'interprétation

- « Membres actives » = les 4 membres inscrites.
- La référence de reçu est mise en majuscules et sans espaces autour, pour que `rec-2026-001` soit bien un doublon.
- L'ordre des contrôles est : identité, rôle, validation, doublon.

## Limites connues (avant toute mise en production)

- **Aucune vraie authentification** : n'importe qui peut envoyer `x-user-id: mariama`.
- Données perdues au redémarrage ; l'audit n'est immuable que dans le programme.
- Pas de correction d'erreur de saisie (prévoir une écriture d'annulation, jamais une suppression).
- Avec très peu de membres, le solde global « anonyme » permet de déduire l'épargne des autres.
- L'anti-doublon repose sur la référence : un même versement saisi avec deux références est crédité deux fois.
# liveConding
