// Bonus « thème casino » : avatars de joueur, pluie de jetons, page 404 du casino.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../components/Layout.jsx';
import { isCasinoUnlocked } from './access.js';
import { useCasinoT } from './i18n.js';

/* ───────────── Avatars de joueur (SVG au trait, DA cyanotype) ───────────── */
const AV = {
  chip: (
    <>
      <circle cx="24" cy="24" r="17" fill="var(--c-memory)" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="var(--c-night)" strokeWidth="3" strokeDasharray="6 5" />
      <circle cx="24" cy="24" r="10" fill="var(--c-night)" />
      <text x="24" y="28.5" textAnchor="middle" className="cz-av__txt">25</text>
    </>
  ),
  ace: (
    <>
      <rect x="12" y="7" width="24" height="34" rx="3" fill="#f3f5f8" stroke="var(--c-night)" strokeWidth="2" />
      <text x="16" y="17" className="cz-av__card">A</text>
      <path d="M24 18c-5 5-7 7-7 10a3.5 3.5 0 0 0 6 2.4L22 34h4l-1-3.6A3.5 3.5 0 0 0 31 28c0-3-2-5-7-10z" fill="var(--c-night)" />
    </>
  ),
  wheel: (
    <>
      <circle cx="24" cy="24" r="17" fill="var(--c-night)" stroke="var(--c-memory)" strokeWidth="2.5" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M24 24L24 9.5A14.5 14.5 0 0 1 34.25 13.75Z" fill={i === 0 ? 'var(--c-future)' : i % 2 ? 'var(--c-memory)' : '#1f4f94'} transform={`rotate(${i * 45} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="6" fill="var(--c-night)" stroke="var(--c-memory)" strokeWidth="1.5" />
    </>
  ),
  seven: (
    <>
      <rect x="8" y="8" width="32" height="32" rx="6" fill="var(--c-night)" stroke="var(--c-memory)" strokeWidth="2.5" />
      <text x="24" y="33" textAnchor="middle" className="cz-av__seven">7</text>
    </>
  ),
  clover: (
    <>
      <circle cx="24" cy="24" r="18" fill="#1f4f94" />
      <g fill="var(--c-future)">
        <circle cx="24" cy="16" r="5.5" /><circle cx="16" cy="24" r="5.5" /><circle cx="32" cy="24" r="5.5" /><circle cx="24" cy="24" r="4" />
      </g>
      <path d="M24 26l-2 12h4z" fill="var(--c-future)" />
    </>
  ),
  crown: (
    <>
      <circle cx="24" cy="24" r="18" fill="var(--c-night)" />
      <path d="M12 32l-2-16 8 7 6-10 6 10 8-7-2 16z" fill="var(--c-memory)" stroke="var(--c-night)" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="12" y="32" width="24" height="4" rx="1" fill="var(--c-memory)" />
      <circle cx="24" cy="26" r="2.2" fill="var(--c-future)" />
    </>
  ),
};
export const AVATARS = Object.keys(AV);

export function Avatar({ id = 'chip', size = 40 }) {
  return (
    <svg className="cz-av" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">
      {AV[id] || AV.chip}
    </svg>
  );
}

/** Choix de l'avatar : bouton dans la barre du haut + panneau de choix (groupe radio). */
export function AvatarPicker({ value, onChange }) {
  const { t } = useCasinoT();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const firstRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    firstRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('mousedown', onClick); };
  }, [open]);

  return (
    <div className="cz-avpick" ref={wrapRef}>
      <button type="button" className="cz-avpick__btn" aria-expanded={open} aria-controls="cz-avpick" aria-label={t('av.change', { name: t(`av.${value}`) })} onClick={() => setOpen((o) => !o)}>
        <Avatar id={value} size={40} />
      </button>
      {open && (
        <div id="cz-avpick" className="cz-avpick__panel" role="radiogroup" aria-label={t('av.title')}>
          <p className="cz-avpick__title">{t('av.title')}</p>
          <div className="cz-avpick__grid">
            {AVATARS.map((id, i) => (
              <button
                key={id}
                ref={i === 0 ? firstRef : undefined}
                type="button"
                role="radio"
                aria-checked={value === id}
                className={`cz-avpick__opt${value === id ? ' is-on' : ''}`}
                onClick={() => { onChange(id); setOpen(false); }}
              >
                <Avatar id={id} size={44} />
                <span>{t(`av.${id}`)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────── Pluie de jetons (grosses victoires, bonus) ───────────── */
const RAIN = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 90) / 100,
  dur: 1.4 + ((i * 29) % 70) / 100,
  v: [5, 10, 25, 50, 100][i % 5],
  rot: (i * 67) % 360,
}));

export function ChipRain({ burst, reduced }) {
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (!burst || reduced) return undefined;
    setShown(burst);
    const timer = setTimeout(() => setShown(null), 2600);
    return () => clearTimeout(timer);
  }, [burst, reduced]);
  if (!shown) return null;
  return (
    <div className="cz-rain" aria-hidden="true" key={shown}>
      {RAIN.map((c, i) => (
        <span key={i} className={`cz-rain__chip cz-chip cz-chip--v${c.v} cz-chip--xs`} style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s`, '--rot': `${c.rot}deg` }}>
          <span className="cz-chip__face" />
        </span>
      ))}
    </div>
  );
}

/* ───────────── Page 404 du casino (/casino/…) ───────────── */
export function CasinoNotFound() {
  const { t } = useCasinoT();
  usePageTitle(t('nf.doc'));
  const open = isCasinoUnlocked();
  return (
    <div className="page container--narrow stack cz-nf">
      <svg className="cz-nf__art" viewBox="0 0 240 160" aria-hidden="true" focusable="false">
        <ellipse cx="96" cy="96" rx="78" ry="52" fill="none" stroke="currentColor" strokeWidth="3" />
        <ellipse cx="96" cy="96" rx="54" ry="34" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
        <text x="96" y="108" textAnchor="middle" className="cz-nf__num">404</text>
        <path d="M168 70q30-40 52-6" fill="none" stroke="var(--c-memory)" strokeWidth="2.5" strokeDasharray="3 6" strokeLinecap="round" />
        <circle cx="222" cy="70" r="9" fill="var(--c-memory)" stroke="var(--c-night)" strokeWidth="2" />
      </svg>
      <p className="cz-nf__kicker">{t('nf.kicker')}</p>
      <h1>{t('nf.title')}</h1>
      <p className="lead">{t('nf.lead')}</p>
      <div className="cluster">
        {open ? <Link className="btn btn--memory" to="/casino">{t('nf.back')}</Link> : <Link className="btn btn--memory" to="/">{t('nf.home')}</Link>}
        <Link className="btn btn--ghost" to="/salles">{t('gate.visit')}</Link>
      </div>
    </div>
  );
}
