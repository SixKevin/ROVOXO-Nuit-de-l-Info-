// Visiteur anonyme + souvenirs restaurés + jauge collective.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, emit } from '../api/client.js';

const VisitorContext = createContext(null);

export function VisitorProvider({ children }) {
  const [visitor, setVisitor] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    api.ensureVisitor().then((v) => alive && setVisitor(v)).catch((e) => alive && setError(e));
    api.get('/stats', null, { silent: true }).then((s) => alive && setStats(s)).catch(() => {});
    return () => { alive = false; };
  }, []);

  const restored = useMemo(() => new Set(visitor?.restored || []), [visitor]);

  /** Restaure un souvenir (idempotent). Émet msf:restored. */
  const restore = useCallback(async (exhibitId) => {
    try {
      const v = visitor || (await api.ensureVisitor());
      const res = await api.post(`/visitors/${v.id}/restore`, { exhibitId }, { silent: true });
      setVisitor(res.visitor);
      setStats(res.stats);
      emit('restored', { exhibitId, firstTime: res.firstTime, total: res.visitor.restored.length });
      return res;
    } catch (e) {
      console.warn('[visiteur] restauration impossible', e.message);
      return null;
    }
  }, [visitor]);

  const value = useMemo(() => ({ visitor, restored, stats, restore, error }), [visitor, restored, stats, restore, error]);
  return <VisitorContext.Provider value={value}>{children}</VisitorContext.Provider>;
}

export const useVisitor = () => useContext(VisitorContext);
