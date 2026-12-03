// Routes IA : guide Écho + tâches enregistrées. Limitées en débit pour protéger le quota.
import { Router } from 'express';
import { askGuide, runTask, listTasks } from '../core/ai.js';
import { wrap, rateLimit } from './http.js';

const r = Router();
const limiter = rateLimit({ windowMs: 60_000, max: 15 });

r.post('/ai/guide', limiter, wrap(async (req, res) => {
  const { message, exhibitId, level, history } = req.body || {};
  res.json(await askGuide({ message, exhibitId, level, history, lang: req.lang }));
}));

r.get('/ai/tasks', (req, res) => res.json(listTasks()));

r.post('/ai/tasks/:task', limiter, wrap(async (req, res) => {
  res.json(await runTask(req.params.task, { lang: req.lang, ...(req.body?.input ?? {}) }));
}));

export default r;
