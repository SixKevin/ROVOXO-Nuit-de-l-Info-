// Routes de lecture du musée : fines couches HTTP au-dessus de core/museum.js
import { Router } from 'express';
import * as museum from '../core/museum.js';
import { getStats } from '../core/visitors.js';
import { notFound } from './http.js';

const r = Router();

r.get('/halls', (req, res) => res.json(museum.listHalls(req.lang)));
r.get('/halls/:id', (req, res) => {
  const h = museum.getHall(req.params.id, req.lang);
  return h ? res.json(h) : notFound(res, 'Salle introuvable');
});

r.get('/exhibits', (req, res) => res.json(museum.listExhibits({ ...req.query, lang: req.lang })));
r.get('/exhibits/:id', (req, res) => {
  const e = museum.getExhibit(req.params.id, req.lang);
  return e ? res.json(e) : notFound(res, 'Pièce introuvable');
});
r.get('/exhibits/:id/related', (req, res) => {
  if (!museum.exhibitExists(req.params.id)) return notFound(res, 'Pièce introuvable');
  res.json(museum.getRelated(req.params.id, req.query.limit, req.lang));
});

r.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  res.json({ query: q, items: q.length >= 2 ? museum.search(q, req.query.limit, req.lang) : [] });
});

r.get('/timeline', (req, res) => res.json(museum.getTimeline(req.lang)));

r.get('/tours', (req, res) => res.json(museum.listTours(req.lang)));
r.get('/tours/:id', (req, res) => {
  const t = museum.getTour(req.params.id, req.lang);
  return t ? res.json(t) : notFound(res, 'Visite introuvable');
});

r.get('/exhibitions/current', (req, res) => res.json(museum.getCurrentExhibition(new Date(), req.lang)));

r.get('/secret-room', (req, res) => res.json(museum.getSecretRoom(req.lang)));

r.get('/meta', (req, res) => res.json({ enums: museum.ENUMS, labels: museum.LABELS }));

r.get('/stats', async (req, res, next) => {
  try {
    res.json(await getStats());
  } catch (e) {
    next(e);
  }
});

export default r;
