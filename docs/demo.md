# Démonstration (2 minutes)

Redémarrer le backend juste avant, pour repartir de 30 000 FCFA.

1. **Mariama (TRESORIERE)** : enregistrer 2 000 FCFA pour Awa Diallo, référence `REC-2026-004`. Le solde passe à 32 000 FCFA.
2. Ressaisir la même référence : message **409**, solde inchangé.
3. Saisir un montant de 0 : message **400**.
4. **Awa (MEMBRE)** : solde personnel de 17 000 FCFA, ses cotisations seulement, pas d'audit. « Tester le blocage » : **403**.
5. **Aminata (PRESIDENTE)** : solde global de 32 000 FCFA et journal d'audit.

## Questions probables de l'enseignant

- **Pourquoi filtrer côté serveur ?** Le code du navigateur peut être contourné.
- **Que se passe-t-il au double clic ?** Le bouton est désactivé, et le serveur refuse la référence déjà utilisée (409).
- **Que changer pour PostgreSQL ?** Réécrire `store.js` avec `schema.sql`, une transaction pour épargne et audit, et traduire l'erreur d'unicité (code `23505`) en 409. Le nom de membre devient un identifiant.
