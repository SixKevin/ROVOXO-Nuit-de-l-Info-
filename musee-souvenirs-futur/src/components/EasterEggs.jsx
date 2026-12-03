// Easter eggs :
// 1. « Tapez n'importe quoi » : un charabia dans la recherche déclenche un saut temporel (clin d'œil au sujet).
// 2. Konami code (↑↑↓↓←→←→BA) : le site bascule en thème 2046.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { emit } from '../api/client.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { unlockSecret, isSecretUnlocked, SECRET_UNLOCK_AT, toast as showToast } from '../lib/secret.js';
import { useI18n } from '../i18n/index.jsx';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Vrai si la requête ressemble à « n'importe quoi » (la phrase elle-même ou un charabia). */
export function isNonsense(q, resultCount) {
  const n = String(q).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (/n.?importe.?quoi|just anything|^anything$/.test(n)) return true;
  if (resultCount > 0) return false;
  const letters = n.replace(/[^a-z]/g, '');
  return letters.length >= 5 && (/[bcdfghjklmnpqrstvwxz]{5,}/.test(letters) || !/[aeiouy]/.test(letters) || /(.)\1{3,}/.test(letters));
}

export function triggerTimeJump() {
  window.dispatchEvent(new CustomEvent('msf:timejump'));
}

export default function EasterEggs() {
  const [jump, setJump] = useState(false);
  const [toast, setToast] = useState('');
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const { restored } = useVisitor();
  const { t } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;

  // Messages éphémères envoyés par le reste du site
  useEffect(() => {
    const fn = (e) => setToast(e.detail?.message || '');
    window.addEventListener('msf:toast', fn);
    return () => window.removeEventListener('msf:toast', fn);
  }, []);

  // Salle secrète : s'ouvre après N souvenirs restaurés
  useEffect(() => {
    if (restored.size >= SECRET_UNLOCK_AT && !isSecretUnlocked()) {
      unlockSecret('restored');
      showToast(tRef.current('secret.unlockedToast'));
    }
  }, [restored.size]);

  // Saut temporel
  useEffect(() => {
    const open = () => {
      lastFocus.current = document.activeElement;
      unlockSecret('timejump');
      setJump(true);
      emit('easter-egg', { name: 'timejump' });
    };
    window.addEventListener('msf:timejump', open);
    return () => window.removeEventListener('msf:timejump', open);
  }, []);

  useEffect(() => {
    if (!jump) return;
    setTimeout(() => closeRef.current?.focus(), 50);
    const t = setTimeout(close, 20000);
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [jump]); // eslint-disable-line react-hooks/exhaustive-deps

  function close() {
    setJump(false);
    lastFocus.current?.focus?.();
  }

  // Konami → thème 2046
  useEffect(() => {
    let pos = 0;
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === KONAMI[pos] ? pos + 1 : key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        const root = document.documentElement;
        const on = root.getAttribute('data-theme') !== '2046';
        if (on) root.setAttribute('data-theme', '2046');
        else root.removeAttribute('data-theme');
        setToast(on ? tRef.current('egg.theme2046') : tRef.current('egg.theme2026'));
        emit('easter-egg', { name: 'konami', on });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <>
      <div className="toast-region" aria-live="polite">{toast && <p className="toast">{toast}</p>}</div>
      {jump && (
        <div className="timejump" role="dialog" aria-modal="true" aria-labelledby="tj-title">
          <div className="timejump__glitch" aria-hidden="true" />
          <div className="timejump__card stack">
            <p className="timejump__kicker">{t('egg.kicker')}</p>
            <h2 id="tj-title">{t('egg.title')}</h2>
            <p>{t('egg.text')}</p>
            <div className="timejump__piece">
              <Icon name="moon" size={40} />
              <div>
                <p className="timejump__piece-title">{t('egg.pieceTitle')}</p>
                <p>{t('egg.pieceText')}</p>
              </div>
            </div>
            <div className="cluster">
              <button ref={closeRef} className="btn btn--memory" onClick={close}>{t('egg.back')}</button>
              <Link className="btn btn--ghost timejump__ghost" to="/salle-secrete" onClick={close}>{t('egg.secret')}</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
