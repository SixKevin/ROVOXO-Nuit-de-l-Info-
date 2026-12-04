// Lobby façon casino en ligne : vignettes de jeux (illustrations SVG cyanotype), cartes bonus, anneau VIP.
import Icon from '../../components/Icon.jsx';
import { MUSEUM_HALLS } from './casinoEngine.js';
import { Chip } from './ui.jsx';
import { useCasinoT } from './i18n.js';

/* ───────────── Illustrations des vignettes (décoratives) ───────────── */

function CoverDefs({ id, from = '#1f4f94', to = '#0d1f3c' }) {
  return (
    <defs>
      <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="1" />
      </pattern>
      <radialGradient id={`${id}-glow`} cx=".5" cy=".42" r=".55">
        <stop offset="0" stopColor="#f5b83d" stopOpacity=".35" />
        <stop offset="1" stopColor="#f5b83d" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function CoverFrame({ id, children, from, to }) {
  return (
    <svg className="cz-tile__art" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <CoverDefs id={id} from={from} to={to} />
      <rect width="200" height="240" fill={`url(#${id}-bg)`} />
      <rect width="200" height="240" fill={`url(#${id}-grid)`} />
      <rect width="200" height="240" fill={`url(#${id}-glow)`} />
      {children}
    </svg>
  );
}

function RouletteCover() {
  const seg = 18;
  return (
    <CoverFrame id="cv-rl">
      <g transform="translate(100 102)">
        <circle r="78" fill="#0d1f3c" stroke="#f5b83d" strokeWidth="3" />
        {Array.from({ length: seg }, (_, i) => {
          const a0 = (i * 360) / seg;
          const a1 = ((i + 1) * 360) / seg;
          const p = (r, a) => [r * Math.cos(((a - 90) * Math.PI) / 180), r * Math.sin(((a - 90) * Math.PI) / 180)];
          const [x1, y1] = p(70, a0); const [x2, y2] = p(70, a1); const [x3, y3] = p(46, a1); const [x4, y4] = p(46, a0);
          const fill = i === 0 ? '#5ed6c4' : i % 2 ? '#f5b83d' : '#132c55';
          return <path key={i} d={`M${x1} ${y1}A70 70 0 0 1 ${x2} ${y2}L${x3} ${y3}A46 46 0 0 0 ${x4} ${y4}Z`} fill={fill} stroke="#0d1f3c" strokeWidth="1" />;
        })}
        <circle r="44" fill="#1f4f94" stroke="#f5b83d" strokeWidth="1.5" />
        <circle r="30" fill="#0d1f3c" />
        <path d="M0-26V26M-26 0H26" stroke="#f5b83d" strokeWidth="3" strokeLinecap="round" />
        <circle r="8" fill="#f5b83d" />
        <circle cx="38" cy="-58" r="6" fill="#f3f5f8" stroke="#0d1f3c" />
      </g>
    </CoverFrame>
  );
}

function SlotsCover() {
  return (
    <CoverFrame id="cv-sl" from="#2557a0">
      <rect x="28" y="40" width="132" height="128" rx="14" fill="#0d1f3c" stroke="#f5b83d" strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${40 + i * 38} 62)`}>
          <rect width="32" height="84" rx="5" fill="#f3f5f8" />
          <rect y="34" width="32" height="18" fill="#f5b83d" opacity=".28" />
        </g>
      ))}
      <text x="56" y="113" textAnchor="middle" className="cz-cover-num">20</text>
      <text x="94" y="113" textAnchor="middle" className="cz-cover-num">46</text>
      <circle cx="132" cy="80" r="7" fill="none" stroke="#2557a0" strokeWidth="2.5" />
      <path d="M126 130l6-12 6 12z" fill="#5ed6c4" />
      <path d="M50 76l6 6 6-6M50 132h12" stroke="#2557a0" strokeWidth="2.5" fill="none" />
      <path d="M86 128l8-6 8 6" stroke="#2557a0" strokeWidth="2.5" fill="none" />
      <path d="M24 104l-8-6v12zM164 104l8-6v12z" fill="#f5b83d" />
      <path d="M170 70v54" stroke="#b9c6d8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="170" cy="62" r="10" fill="#f5b83d" />
      <rect x="40" y="178" width="108" height="14" rx="7" fill="#132c55" stroke="#f5b83d" strokeWidth="1.5" />
    </CoverFrame>
  );
}

function BlackjackCover() {
  return (
    <CoverFrame id="cv-bj" from="#1a467f">
      <path d="M-10 196Q100 140 210 196V240H-10z" fill="#0e2a58" stroke="#f5b83d" strokeWidth="2" />
      <g transform="translate(72 112) rotate(-14)">
        <rect x="-38" y="-56" width="76" height="108" rx="8" fill="#f3f5f8" stroke="#0d1f3c" strokeWidth="2" />
        <text x="-26" y="-34" className="cz-cover-card">A</text>
        <text x="0" y="16" textAnchor="middle" className="cz-cover-suit">♠</text>
      </g>
      <g transform="translate(124 108) rotate(12)">
        <rect x="-38" y="-56" width="76" height="108" rx="8" fill="#f3f5f8" stroke="#0d1f3c" strokeWidth="2" />
        <text x="-26" y="-34" className="cz-cover-card cz-cover-card--red">10</text>
        <text x="0" y="16" textAnchor="middle" className="cz-cover-suit cz-cover-suit--red">♥</text>
      </g>
      <g transform="translate(100 206)">
        <circle r="16" fill="#f5b83d" stroke="#0d1f3c" strokeWidth="2" strokeDasharray="5 3" />
        <text y="5" textAnchor="middle" className="cz-cover-chip">21</text>
      </g>
    </CoverFrame>
  );
}

function QuizCover() {
  return (
    <CoverFrame id="cv-qz" from="#16507a">
      <rect x="40" y="38" width="120" height="140" rx="4" fill="none" stroke="#f5b83d" strokeWidth="4" />
      <rect x="50" y="48" width="100" height="120" fill="#0d1f3c" stroke="#f5b83d" strokeWidth="1" />
      <text x="100" y="156" textAnchor="middle" className="cz-cover-q">?</text>
      <path d="M150 34l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" fill="#5ed6c4" />
      <path d="M44 172l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#f5b83d" />
      <rect x="30" y="196" width="140" height="8" rx="4" fill="#132c55" />
      <rect x="30" y="196" width="62" height="8" rx="4" fill="#5ed6c4" />
    </CoverFrame>
  );
}

function HallsCover() {
  const colors = ['--hall-sante', '--hall-energie', '--hall-numerique', '--hall-espace', '--hall-collectifs', '--hall-insolite'];
  return (
    <CoverFrame id="cv-hl" from="#204a86">
      <path d="M30 92L100 46l70 46z" fill="#0d1f3c" stroke="#f5b83d" strokeWidth="3" strokeLinejoin="round" />
      <rect x="34" y="92" width="132" height="10" fill="#f5b83d" />
      {colors.map((c, i) => (
        <rect key={c} x={40 + i * 21} y="108" width="12" height="66" rx="2" style={{ fill: `var(${c})` }} stroke="#0d1f3c" strokeWidth="1.5" />
      ))}
      <rect x="28" y="176" width="144" height="10" fill="#f5b83d" />
      <rect x="20" y="188" width="160" height="8" fill="#132c55" />
      <circle cx="100" cy="76" r="7" fill="#5ed6c4" />
    </CoverFrame>
  );
}

const COVERS = { roulette: RouletteCover, slots: SlotsCover, blackjack: BlackjackCover, quiz: QuizCover, halls: HallsCover };

/**
 * Vignette de jeu : illustration, badge, nom. Au survol (ou au focus clavier), un voile apparaît
 * avec le nom, un grand bouton « Jouer » et un lien « Voir les règles ».
 * Sur écran tactile, toucher la vignette lance le jeu.
 */
export function GameTile({ id, title, sub, badge, onOpen, onRules, disabled }) {
  const { t } = useCasinoT();
  const Cover = COVERS[id];
  return (
    <div className={`cz-tile${disabled ? ' is-disabled' : ''}`}>
      <Cover />
      {badge && <span className={`cz-tile__badge cz-tile__badge--${badge}`}>{t(`lobby.badge.${badge}`)}</span>}
      <span className="cz-tile__info" aria-hidden="true">
        <span className="cz-tile__name">{title}</span>
        <span className="cz-tile__sub">{sub}</span>
      </span>
      <span className="cz-tile__over" aria-hidden="true">
        <span className="cz-tile__over-name">{title}</span>
        <span className="cz-tile__play"><Icon name="play" size={18} /> {t('lobby.play')}</span>
      </span>
      <button type="button" className="cz-tile__hit" onClick={onOpen} disabled={disabled} aria-label={`${t('lobby.play')} : ${title}. ${sub}`} />
      {onRules && (
        <button type="button" className="cz-tile__rules" onClick={onRules} disabled={disabled}>
          {t('tile.rules')}<span className="sr-only"> : {title}</span>
        </button>
      )}
    </div>
  );
}

/** Anneau de progression du rang (pourcentage). */
export function VipRing({ pct, label }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <span className="cz-vip__ring" role="img" aria-label={label}>
      <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" focusable="false">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="4" />
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--cz-accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 24 24)" />
      </svg>
      <span>{Math.round(pct)}%</span>
    </span>
  );
}

/** Carte bonus de la colonne (mission, coffre, quiz). */
export function PromoCard({ tone, kicker, title, meta, children, art }) {
  return (
    <section className={`cz-promo cz-promo--${tone}`}>
      <div className="cz-promo__text">
        <span className="cz-promo__kicker">{kicker}</span>
        <h3 className="cz-promo__title">{title}</h3>
        {meta && <span className="cz-promo__meta">{meta}</span>}
      </div>
      <span className="cz-promo__art" aria-hidden="true">{art}</span>
      {children && <div className="cz-promo__action">{children}</div>}
    </section>
  );
}

export const PromoArt = {
  mission: (
    <svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="24" cy="24" r="11" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="24" cy="24" r="4" fill="currentColor" /><path d="M24 24L42 8M36 8h6v6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
  ),
  chest: (
    <svg viewBox="0 0 48 48" width="48" height="48"><path d="M6 20h36v20H6z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /><path d="M6 20c0-8 6-12 18-12s18 4 18 12" fill="none" stroke="currentColor" strokeWidth="3" /><rect x="20" y="17" width="8" height="10" rx="2" fill="currentColor" /><path d="M6 28h36" stroke="currentColor" strokeWidth="2" /></svg>
  ),
  quiz: (
    <svg viewBox="0 0 48 48" width="48" height="48"><rect x="7" y="7" width="34" height="34" rx="4" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M18 19a6 6 0 1 1 9 5c-2 1-3 2-3 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><circle cx="24" cy="35" r="2.2" fill="currentColor" /></svg>
  ),
};

/** Petite rangée des six salles (pastilles allumées ou éteintes). */
export function HallDots({ unlocked }) {
  return (
    <span className="cz-hall-dots" aria-hidden="true">
      {MUSEUM_HALLS.map((h) => (
        <span key={h.id} className={`cz-hall-dots__d${unlocked.includes(h.id) ? ' is-on' : ''}`} style={{ '--accent': `var(${h.accent})` }}>
          <Icon name={h.icon} size={14} />
        </span>
      ))}
    </span>
  );
}

export { Chip };
