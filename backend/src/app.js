import express from 'express';
import cors from 'cors';
import { createStore } from './store.js';
import { createServices } from './services.js';
import { identifier, autoriser } from './auth.js';

export function createApp({ store = createStore(), origin = 'http://localhost:5173' } = {}) {
  const services = createServices(store);
  const app = express();
  app.use(cors({ origin }));
  app.use(express.json({ limit: '10kb' }));
  app.use('/api', identifier);

  app.get('/api/tableau-de-bord', async (req, res) => {
    res.json(await services.tableauDeBord(req.user));
  });
  app.get('/api/epargnes', async (req, res) => {
    res.json(await services.lister(req.user, req.query.membre));
  });
  app.post('/api/epargnes', autoriser('TRESORIERE'), async (req, res) => {
    res.status(201).json(await services.enregistrer(req.body, req.user));
  });
  app.get('/api/audit', autoriser('TRESORIERE', 'PRESIDENTE'), async (req, res) => {
    res.json(await services.journalAudit());
  });

  // Express 5 transmet ici aussi les erreurs des fonctions async.
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status === 500) console.error(err);
    const message = err.type === 'entity.parse.failed' ? 'JSON invalide.'
      : status === 500 ? 'Erreur interne.' : err.message;
    res.status(status).json({ erreur: message });
  });

  return app;
}
