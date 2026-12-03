// Application Express partagée par le serveur local (server/index.js)
// et la function Netlify (netlify/functions/api.js).
import express from 'express';
import museumRoutes from './routes/museum.js';
import visitorRoutes from './routes/visitor.js';
import aiRoutes from './routes/ai.js';
import challenges from './challenges/registry.js';
import { registerTask, aiEnabled } from './core/ai.js';
import { countExhibits, normLang } from './core/museum.js';
import { driverName } from './core/store.js';
import { sendError } from './routes/http.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  // Langue de la requête : ?lang=en, en-tête X-Lang, sinon français
  app.use((req, res, next) => {
    req.lang = normLang(req.query.lang || req.get('x-lang') || 'fr');
    next();
  });

  const api = express.Router();
  api.get('/health', (req, res) =>
    res.json({ ok: true, ai: aiEnabled(), exhibits: countExhibits(), store: driverName(), challenges: challenges.map((c) => c.name), version: '0.1.0' })
  );
  api.use(museumRoutes);
  api.use(visitorRoutes);
  api.use(aiRoutes);

  // Défis annexes : routeurs + tâches IA
  for (const c of challenges) {
    if (!c?.name) continue;
    for (const [name, def] of Object.entries(c.aiTasks || {})) registerTask(name, def);
    if (c.router) {
      if (c.mount) app.use(c.mount, c.router);
      else api.use(`/challenges/${c.name}`, c.router);
    }
  }

  app.use('/api', api);
  app.use('/api', (req, res) => sendError(res, 404, 'NOT_FOUND', `Route inconnue : ${req.method} ${req.originalUrl}`));

  // Gestion d'erreurs centralisée
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return sendError(res, 400, 'BAD_JSON', 'JSON invalide');
    if (err.type === 'entity.too.large') return sendError(res, 413, 'TOO_LARGE', 'Requête trop volumineuse');
    const status = err.status || 500;
    if (status >= 500) console.error('[api]', err);
    sendError(res, status, err.code || 'SERVER_ERROR', status >= 500 ? 'Erreur interne du musée' : err.message);
  });

  return app;
}
