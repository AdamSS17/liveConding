# Veille préparatoire (section 3 du sujet)

## A. Domaine métier et produit

- **MVP** : la plus petite version réellement utilisable. **Exclusions explicites** : ce qu'on décide de ne pas faire (Mobile Money, intérêts, SMS).
- **Caisse communautaire** : la Trésorière saisit, la Présidente contrôle, la Membre consulte son épargne. Séparer saisie et contrôle limite les erreurs et les fraudes.
- **Audit trail** : journal horodaté et non modifiable (qui, quoi, pour qui, combien, référence). Il permet de reconstituer l'historique en cas de litige.

## B. API REST, règles et accès

- **Verbes** : GET lit, POST crée.
- **Codes** : 200 lu, 201 créé, 400 donnée invalide, 401 non identifié, 403 identifié mais interdit, 409 conflit avec l'existant.
- **RBAC** : le droit dépend du rôle. Ici : `autoriser('TRESORIERE')`.
- **ABAC** : le droit dépend d'attributs, ici le propriétaire de la donnée. Ici : filtre `membre === user.nom` côté serveur.
- **Idempotence** : rejouer la même requête ne change pas deux fois l'état. Ici, `referenceRecu` unique : le second envoi reçoit 409.

## C. Stack technique

- **Express** : `express.json()` lit le corps JSON ; un **middleware** s'exécute avant la route (identification, rôle).
- **CORS** : 5173 et 3001 sont deux origines différentes ; le navigateur bloque la réponse si le serveur n'autorise pas l'origine. CORS ne protège pas l'API contre curl.
- **Monolithe modulaire** : une seule application, découpée en routes, services et stockage.
- **React** : `useState` garde l'état, `useEffect` déclenche le chargement, `fetch` appelle l'API. `fetch` ne lève pas d'erreur sur un 400 ou un 409 : il faut tester `res.ok`.

## D. Pratique et outillage

- **Git** : `git init`, `git switch -c vibe-sprint1`, `git add`, `git commit`.
- **Vibe coding** : développer vite par prompts, puis vérifier soi-même les règles et la sécurité.
