// Tout ce qui entoure la porte du casino : lien dans l'en-tête (une fois ouverte),
// tuile sur l'accueil, jeton égaré dans la salle Insolite, page « porte fermée ».
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useVisitor } from '../../hooks/useVisitor.jsx';
import { usePageTitle } from '../../components/Layout.jsx';
import { CASINO_UNLOCK_AT, LOST_TOKEN_HALL, isCasinoUnlocked, unlockCasino, useCasinoUnlocked } from './access.js';
import { useCasinoT } from './i18n.js';
import { CasinoToast } from './ui.jsx';
import './casino.css';

/** Jeton de casino au trait (décoratif). */
export function TokenGlyph({ size = 28 }) {
  return (
    <svg className="cz-token-glyph" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 3.8" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 10.5v5.5l3.5 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Emplacement « header.after » (toujours monté) :
 * surveille les souvenirs restaurés pour ouvrir la porte, puis affiche le lien « Casino ».
 */
export function CasinoDoorLink() {
  const unlocked = useCasinoUnlocked();
  const visitor = useVisitor();
  const count = visitor?.restored?.size || 0;
  const { t } = useCasinoT();
  const [notice, setNotice] = useState(null);
  const close = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (count >= CASINO_UNLOCK_AT && !isCasinoUnlocked()) unlockCasino('restored');
  }, [count]);

  // Popup cliquable à l'ouverture de la porte (souvenirs restaurés ou jeton égaré).
  useEffect(() => {
    const onUnlock = () => setNotice({ id: Date.now(), title: '', text: '', to: '/casino', cta: '' });
    window.addEventListener('msf:casino-unlocked', onUnlock);
    return () => window.removeEventListener('msf:casino-unlocked', onUnlock);
  }, []);

  return (
    <>
      {unlocked && (
        <NavLink to="/casino" className="cz-door" aria-label={t('gate.navAria')}>
          <TokenGlyph size={22} />
          <span className="cz-door__label">{t('gate.navLabel')}</span>
        </NavLink>
      )}
      <CasinoToast
        notice={notice && { ...notice, title: t('toast.door'), text: t('toast.doorText'), cta: t('toast.doorVisit') }}
        onClose={close}
      />
    </>
  );
}

/** Emplacement « home.after » : la porte du casino, fermée ou ouverte. */
export function CasinoHomeTile() {
  const unlocked = useCasinoUnlocked();
  const visitor = useVisitor();
  const { t } = useCasinoT();
  const n = Math.min(visitor?.restored?.size || 0, CASINO_UNLOCK_AT);

  return (
    <section className="section container" aria-labelledby="cz-door-title">
      <Link to="/casino" className={`cz-door-tile${unlocked ? ' is-open' : ''}`}>
        <span className="cz-door-tile__icon"><TokenGlyph size={44} /></span>
        <span className="cz-door-tile__kicker">{t('gate.tileKicker')}</span>
        <span id="cz-door-title" className="cz-door-tile__name">
          {unlocked ? t('gate.tileOpenName') : t('gate.tileLockedName')}
        </span>
        <span className="cz-door-tile__text">
          {unlocked ? t('gate.tileOpenText') : t('gate.tileLockedText', { n: CASINO_UNLOCK_AT })}
        </span>
        <span className="cz-door-tile__meta">
          {unlocked ? t('gate.tileOpenCta') : t('gate.progress', { n, total: CASINO_UNLOCK_AT })}
        </span>
      </Link>
    </section>
  );
}

/** Emplacement « exhibit.after » : le Chrono-Jeton égaré, seulement dans la salle Insolite. */
export function LostToken({ exhibit }) {
  const unlocked = useCasinoUnlocked();
  const { t } = useCasinoT();
  const [found, setFound] = useState(false);
  const goRef = useRef(null);

  useEffect(() => {
    if (found) goRef.current?.focus();
  }, [found]);

  if (exhibit?.hall !== LOST_TOKEN_HALL) return null;
  if (unlocked && !found) return null;

  if (found) {
    return (
      <p className="cz-lost cz-lost--found" role="status">
        <TokenGlyph size={26} />
        <span>{t('gate.lostFound')}</span>
        <Link ref={goRef} to="/casino" className="btn btn--small btn--memory">{t('gate.lostGo')}</Link>
      </p>
    );
  }
  return (
    <p className="cz-lost">
      <button
        type="button"
        className="cz-lost__btn"
        aria-label={t('gate.lostAria')}
        onClick={() => {
          unlockCasino('token');
          setFound(true);
        }}
      >
        <TokenGlyph size={22} />
        <span>{t('gate.lostBtn')}</span>
      </button>
    </p>
  );
}

/** Page affichée sur /casino tant que la porte est fermée. */
export function LockedCasino() {
  const visitor = useVisitor();
  const { t } = useCasinoT();
  const n = Math.min(visitor?.restored?.size || 0, CASINO_UNLOCK_AT);

  usePageTitle(t('gate.lockedDoc'));

  return (
    <div className="page container--narrow stack cz-locked">
      <span className="cz-locked__icon"><TokenGlyph size={56} /></span>
      <h1>{t('gate.lockedTitle')}</h1>
      <p className="lead">{t('gate.lockedLead', { n: CASINO_UNLOCK_AT })}</p>
      <div className="cz-locked__progress">
        <span className="cz-locked__track" role="progressbar" aria-valuemin={0} aria-valuemax={CASINO_UNLOCK_AT} aria-valuenow={n} aria-label={t('gate.progress', { n, total: CASINO_UNLOCK_AT })}>
          <span style={{ width: `${(n / CASINO_UNLOCK_AT) * 100}%` }} />
        </span>
        <span className="cz-locked__count">{t('gate.progress', { n, total: CASINO_UNLOCK_AT })}</span>
      </div>
      <p className="cz-locked__hint">{t('gate.hint')}</p>
      <div className="cluster">
        <Link className="btn btn--memory" to="/salles">{t('gate.visit')}</Link>
        <Link className="btn btn--ghost" to={`/salles/${LOST_TOKEN_HALL}`}>{t('gate.oddities')}</Link>
      </div>
    </div>
  );
}
