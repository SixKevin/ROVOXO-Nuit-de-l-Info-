// Utilitaires HTTP partagés : format d'erreur, async, limiteur de débit simple.

export function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

export const notFound = (res, message = 'Introuvable') => sendError(res, 404, 'NOT_FOUND', message);

/** Enveloppe un handler async : les erreurs partent vers le middleware d'erreur. */
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Limiteur de débit en mémoire (par IP, par instance).
 * Suffisant pour protéger le quota IA d'un abus basique.
 */
export function rateLimit({ windowMs = 60_000, max = 20 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const ip = req.headers['x-nf-client-connection-ip'] || req.headers['x-forwarded-for']?.split(',')[0] || req.ip || 'local';
    const now = Date.now();
    const entry = hits.get(ip) || { n: 0, reset: now + windowMs };
    if (now > entry.reset) {
      entry.n = 0;
      entry.reset = now + windowMs;
    }
    entry.n++;
    hits.set(ip, entry);
    if (hits.size > 5000) hits.clear();
    if (entry.n > max) {
      res.set('Retry-After', Math.ceil((entry.reset - now) / 1000));
      return sendError(res, 429, 'RATE_LIMITED', 'Trop de demandes, Écho reprend son souffle. Réessayez dans un instant.');
    }
    next();
  };
}
