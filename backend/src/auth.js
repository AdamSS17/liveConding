// Authentification SIMULÉE (démo uniquement) : l'en-tête x-user-id désigne
// l'utilisatrice. Le rôle est déduit côté serveur, jamais fourni par le client.
import { MEMBRES } from './store.js';
import { HttpError, ForbiddenError } from './errors.js';

export function identifier(req, res, next) {
  const user = MEMBRES.find((m) => m.id === req.get('x-user-id'));
  if (!user) return next(new HttpError(401, 'Utilisatrice non identifiée.'));
  req.user = user;
  next();
}

export const autoriser = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : next(new ForbiddenError(`Action interdite pour le rôle ${req.user.role}.`));
