// Routes de lecture du musée : fines couches HTTP au-dessus de core/museum.js
import { Router } from 'express';
import * as museum from '../core/museum.js';
import { getStats } from '../core/visitors.js';
import { notFound } from './http.js';

const r = Router();

r.get('/halls', (req, res) => res.json(museum.listHalls()));
r.get('/halls/:id', (req, res) => {
  const h = museum.getHall(req.params.id);
  return h ? res.json(h) : notFound(res, 'Salle introuvable');
});

r.get('/exhibits', (req, res) => res.json(museum.listExhibits(req.query)));
r.get('/exhibits/:id', (req, res) => {
  const e = museum.getExhibit(req.params.id);
  return e ? res.json(e) : notFound(res, 'Pièce introuvable');
});
r.get('/exhibits/:id/related', (req, res) => {
  if (!museum.exhibitExists(req.params.id)) return notFound(res, 'Pièce introuvable');
  res.json(museum.getRelated(req.params.id, req.query.limit));
});

r.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  res.json({ query: q, items: q.length >= 2 ? museum.search(q, req.query.limit) : [] });
});

r.get('/timeline', (req, res) => res.json(museum.getTimeline()));

r.get('/tours', (req, res) => res.json(museum.listTours()));
r.get('/tours/:id', (req, res) => {
  const t = museum.getTour(req.params.id);
  return t ? res.json(t) : notFound(res, 'Visite introuvable');
});

r.get('/exhibitions/current', (req, res) => res.json(museum.getCurrentExhibition()));

r.get('/meta', (req, res) => res.json({ enums: museum.ENUMS, labels: museum.LABELS }));

r.get('/stats', async (req, res, next) => {
  try {
    res.json(await getStats());
  } catch (e) {
    next(e);
  }
});

export default r;
