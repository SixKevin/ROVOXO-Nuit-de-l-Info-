// Routes visiteur : création, restauration des souvenirs, état par défi.
import { Router } from 'express';
import * as visitors from '../core/visitors.js';
import { wrap, notFound, rateLimit } from './http.js';

const r = Router();

r.post('/visitors', rateLimit({ windowMs: 60_000, max: 10 }), wrap(async (req, res) => {
  res.status(201).json(await visitors.createVisitor());
}));

r.get('/visitors/:id', wrap(async (req, res) => {
  const v = await visitors.getVisitor(req.params.id);
  return v ? res.json(v) : notFound(res, 'Visiteur inconnu');
}));

r.post('/visitors/:id/restore', wrap(async (req, res) => {
  res.json(await visitors.restoreExhibit(req.params.id, String(req.body?.exhibitId || '')));
}));

r.get('/visitors/:id/state/:ns', wrap(async (req, res) => {
  res.json(await visitors.getNamespace(req.params.id, req.params.ns));
}));

r.patch('/visitors/:id/state/:ns', wrap(async (req, res) => {
  res.json(await visitors.setNamespace(req.params.id, req.params.ns, req.body));
}));

export default r;
