// Briques visuelles du casino : jetons, cartes, croupière, symboles.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { MUSEUM_HALLS, hallLabel } from './casinoEngine.js';
import { useCasinoT } from './i18n.js';

export const CHIP_VALUES = [5, 10, 25, 50, 100];

/** Jeton de casino (bord cranté + liseré). Bouton si onClick, sinon décoratif. */
export function Chip({ value, size = 'md', selected = false, onClick, disabled, label, text }) {
  const { t } = useCasinoT();
  const cls = `cz-chip cz-chip--v${value} cz-chip--${size}${selected ? ' is-selected' : ''}`;
  const face = <span className="cz-chip__face">{text ?? value}</span>;
  if (!onClick) return <span className={cls} aria-hidden="true">{face}</span>;
  return (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-pressed={selected} aria-label={label || t('page.chipLabel', { v: value })}>
      {face}
    </button>
  );
}

/** Décompose un montant en jetons (les plus gros d'abord), 6 max affichés. */
export function ChipStack({ amount, size = 'md' }) {
  const { t } = useCasinoT();
  const stack = [];
  let rest = amount;
  for (const v of [...CHIP_VALUES].reverse()) {
    while (rest >= v && stack.length < 6) {
      stack.push(v);
      rest -= v;
    }
  }
  if (!stack.length && amount > 0) stack.push(5);
  return (
    <span className="chip-stack" role="img" aria-label={t('chip.stack', { n: amount })}>
      {stack.map((v, i) => (
        <span key={i} className="chip-stack__item" style={{ '--i': i }}>
          <Chip value={v} size={size} text="" />
        </span>
      ))}
      <span className="chip-stack__total">{amount}</span>
    </span>
  );
}

export function HallGlyph({ hall, size = 22 }) {
  return (
    <span className="hall-glyph" style={{ '--accent': `var(${hall.accent})` }}>
      <Icon name={hall.icon} size={size} />
    </span>
  );
}

/** Symbole de rouleau : icône de salle, ou « 2046 » pour la Singularité. */
export function SlotSymbol({ symbol }) {
  const { lang } = useCasinoT();
  if (!symbol.icon) {
    return <span className="sym sym--singularite" role="img" aria-label={lang === 'en' ? 'Singularity 2046' : 'Singularité 2046'}>2046</span>;
  }
  return (
    <span className="sym" style={{ '--accent': `var(${symbol.accent})` }} role="img" aria-label={hallLabel(symbol.hall, lang)}>
      <Icon name={symbol.icon} size={44} strokeWidth={1.6} />
    </span>
  );
}

/** Lettre affichée sur la carte : V/D/R en français, J/Q/K en anglais. */
export const rankShort = (rank, lang) => (['V', 'D', 'R', 'A'].includes(rank) ? (lang === 'en' ? { V: 'J', D: 'Q', R: 'K', A: 'A' }[rank] : rank) : rank);

export function useCardName() {
  const { t } = useCasinoT();
  return (c) => t('card.name', { rank: ['V', 'D', 'R', 'A'].includes(c.rank) ? t(`rank.${c.rank}`) : c.rank, suit: t(`suit.${c.suit}`) });
}

/** Vraie carte à jouer : papier, indices aux coins, grand symbole central, dos cyanotype. */
export function PlayingCard({ card, down = false, index = 0, tone = 'player' }) {
  const { t, lang } = useCasinoT();
  const cardName = useCardName();
  const red = card.suit === '♥' || card.suit === '♦';
  const r = rankShort(card.rank, lang);
  const face = ['V', 'D', 'R', 'A'].includes(card.rank);
  return (
    <div
      className={`pcard pcard--${tone}${down ? ' is-down' : ''}${red ? ' is-red' : ''}`}
      style={{ '--n': index }}
      role="img"
      aria-label={down ? t('card.down') : cardName(card)}
    >
      <div className="pcard__inner">
        <div className="pcard__face">
          <span className="pcard__corner pcard__corner--tl"><b>{r}</b><i>{card.suit}</i></span>
          <span className="pcard__pip">{face ? r : card.suit}</span>
          <span className="pcard__corner pcard__corner--br"><b>{r}</b><i>{card.suit}</i></span>
        </div>
        <div className="pcard__back">
          <svg viewBox="0 0 64 90" aria-hidden="true" focusable="false">
            <rect x="4" y="4" width="56" height="82" rx="4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="32" cy="45" r="17" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M32 28a17 17 0 0 0 0 34" fill="currentColor" />
            <circle cx="32" cy="45" r="4.5" fill="var(--cz-accent)" />
            <path d="M12 12l6 6M52 12l-6 6M12 78l6-6M52 78l-6-6" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Croupière : buste stylisé + bulle de dialogue (région live pour les lecteurs d'écran). */
export function Croupier({ message, onPoke }) {
  const { t } = useCasinoT();
  const avatar = (
      <svg className="croupier__avatar" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <circle cx="40" cy="40" r="38" fill="var(--c-night)" stroke="var(--cz-accent)" strokeWidth="2" />
        <path d="M14 74c2-16 14-22 26-22s24 6 26 22" fill="#1c3a6b" />
        <path d="M30 56l10 9 10-9" fill="#f3f5f8" />
        <path d="M33 62l7-4 7 4-7 4Z" fill="var(--cz-accent)" />
        <circle cx="40" cy="34" r="13" fill="#e8d3b8" />
        <path d="M27 31c1-10 8-14 14-13 7 1 12 6 12 14-4-5-10-7-15-6-5 0-9 2-11 5Z" fill="#0d1f3c" />
        <rect x="31" y="32" width="18" height="6" rx="3" fill="none" stroke="#0d1f3c" strokeWidth="1.2" />
        <path d="M36 44q4 3 8 0" stroke="#8a5a2b" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </svg>
  );
  return (
    <aside className="croupier" aria-label={t('croupier.label')}>
      {onPoke ? (
        <button type="button" className="croupier__poke" onClick={onPoke} aria-label={t('croupier.poke')}>{avatar}</button>
      ) : avatar}
      <div className="croupier__bubble" aria-live="polite">
        <strong className="croupier__who">{t('croupier.who')}</strong>
        <p>{message}</p>
      </div>
    </aside>
  );
}

export function SoundIcon({ muted }) {
  return (
    <span className="sound-icon">
      <Icon name="volume" size={22} />
      {muted && (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" className="sound-icon__slash">
          <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

export const hallById = (id) => MUSEUM_HALLS.find((h) => h.id === id);

/**
 * Popup cliquable (en bas de l'écran) : titre, détail, lien et bouton de fermeture.
 * Disparaît seule après `duration` ms, sauf si la souris ou le focus clavier est dessus.
 * notice = { id, title, text, to, cta, icon, accent } | null
 */
export function CasinoToast({ notice, onClose, duration = 9000 }) {
  const { t } = useCasinoT();
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!notice || hold) return undefined;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [notice?.id, hold, duration, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!notice) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notice?.id, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="cz-toast-region" role="status" aria-live="polite">
      {notice && (
        <div
          key={notice.id}
          className="cz-toast"
          style={{ '--accent': `var(${notice.accent || '--c-memory'})` }}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
        >
          <Link to={notice.to} className="cz-toast__main" onClick={onClose}>
            <span className="cz-toast__icon">
              {notice.icon ? <Icon name={notice.icon} size={26} /> : <Chip value={25} size="sm" text="" />}
            </span>
            <span className="cz-toast__body">
              <strong>{notice.title}</strong>
              {notice.text && <span>{notice.text}</span>}
              <span className="cz-toast__cta">{notice.cta} <Icon name="arrowRight" size={16} /></span>
            </span>
          </Link>
          <button type="button" className="cz-toast__close" onClick={onClose} aria-label={t('toast.close')}>
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
