// Préférences du défi (niveau, lecture épurée, police) : localStorage + état visiteur.
import { useCallback, useEffect, useState } from 'react';
import { usePrefs } from '../../hooks/usePrefs.jsx';
import { api } from '../../api/client.js';

const PREFS_KEY = 'dk.prefs';

function loadPrefs(museumLevel) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { /* rien */ }
  return { profile: museumLevel === 'expert' ? 'expert' : 'debutant', chosen: false, calm: false, dys: false, ...saved };
}

export function useDkPrefs() {
  const { prefs, setPref } = usePrefs();
  const [p, setP] = useState(() => loadPrefs(prefs.level));
  useEffect(() => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch { /* rien */ }
    api.state.patch('decathlon', { profile: p.profile }).catch(() => {});
  }, [p]);
  const set = useCallback((k, v) => {
    // Écrit tout de suite dans localStorage : si on change de page juste après (clic sur un vélo
    // dans le Vestiaire), la page suivante lit déjà le bon niveau et ne rouvre pas la fenêtre.
    const next = { ...loadPrefs(prefs.level), [k]: v, ...(k === 'profile' ? { chosen: true } : {}) };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* rien */ }
    setP((o) => ({ ...o, [k]: v, ...(k === 'profile' ? { chosen: true } : {}) }));
    // Le guide Écho parle au même niveau que la fiche.
    if (k === 'profile') setPref('level', v === 'expert' ? 'expert' : 'adulte');
  }, [setPref, prefs.level]);
  return [p, set];
}
