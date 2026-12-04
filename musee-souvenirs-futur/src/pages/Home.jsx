import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../components/Layout.jsx';
import MemoryGauge from '../components/MemoryGauge.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import Slot from '../components/Slot.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { useSecretUnlocked, SECRET_UNLOCK_AT } from '../lib/secret.js';
import { useFuture } from '../lib/future.js';
import { useI18n } from '../i18n/index.jsx';

export default function Home() {
  const { t } = useI18n();
  const TITLE = t('home.title');
  usePageTitle(null);
  const halls = useFetch('/halls');
  const expo = useFetch('/exhibitions/current');
  const tours = useFetch('/tours');
  const total = halls.data?.reduce((n, h) => n + h.count, 0);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__text">
            <h1 id="hero-title" className="hero__title">
              <span className="sr-only">{TITLE}</span>
              <span aria-hidden="true" className="develop" key={TITLE}>
                {[...TITLE].map((c, i) => (
                  <span key={i} style={{ '--i': i }}>{c}</span>
                ))}
              </span>
            </h1>
            <div className="hero__story stack">
              <p>{t('home.story1')}</p>
              <p>{t('home.story2')}</p>
            </div>
            <div className="cluster hero__cta">
              <Link className="btn btn--memory" to="/salles">{t('home.enter')}</Link>
              <Link className="btn btn--ghost hero__ghost" to="/visites/express">{t('home.express')}</Link>
            </div>
          </div>
          <TimeArc />
        </div>
      </section>

      <section className="section container" aria-labelledby="mem-title">
        <div className="memory-block">
          <div className="stack">
            <h2 id="mem-title">{t('home.memTitle')}</h2>
            <p className="measure">{t('home.memText')}</p>
          </div>
          <MemoryGauge total={total} />
        </div>
      </section>

      <section className="section container" aria-labelledby="halls-title">
        <div className="section__head">
          <h2 id="halls-title">{t('home.hallsTitle')}</h2>
          <Link to="/salles">{t('home.allHalls')}</Link>
        </div>
        {halls.loading && <Loading />}
        {halls.error && <ErrorState error={halls.error} onRetry={halls.reload} />}
        {halls.data && <HallGrid halls={halls.data} />}
      </section>

      {expo.data && (
        <section className="section section--tinted" aria-labelledby="expo-title">
          <div className="container">
            <div className="section__head">
              <div className="stack" style={{ '--stack': 'var(--sp-2)' }}>
                <p className="kicker"><Icon name="clock" size={18} /> {t('home.expoKicker')}</p>
                <h2 id="expo-title">{expo.data.title}</h2>
                <p className="measure">{expo.data.intro}</p>
              </div>
            </div>
            <ul role="list" className="grid-cards">
              {expo.data.exhibits.map((e) => <li key={e.id}><ExhibitCard exhibit={e} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {tours.data && (
        <section className="section container" aria-labelledby="tours-title">
          <div className="section__head">
            <h2 id="tours-title">{t('home.toursTitle')}</h2>
            <Link to="/visites">{t('home.allTours')}</Link>
          </div>
          <ul role="list" className="tour-list">
            {tours.data.map((tour) => (
              <li key={tour.id}>
                <Link to={`/visites/${tour.id}`} className="tour-item">
                  <span className="tour-item__dur">{t('tours.min', { d: tour.duration })}</span>
                  <span className="tour-item__title">{tour.title}</span>
                  <span className="tour-item__intro">{tour.intro}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Slot name="home.after" />
    </>
  );
}

export function HallGrid({ halls }) {
  const { t } = useI18n();
  const unlocked = useSecretUnlocked();
  const { restored } = useVisitor();
  const n = Math.min(restored.size, SECRET_UNLOCK_AT);
  return (
    <ul role="list" className="hall-grid">
      {halls.map((h) => (
        <li key={h.id}>
          <Link to={`/salles/${h.id}`} className="hall-tile" style={{ '--accent': `var(${h.accent})` }}>
            <span className="hall-tile__icon" aria-hidden="true"><Icon name={h.icon} size={30} /></span>
            <span className="hall-tile__name">{h.name}</span>
            <span className="hall-tile__tagline">{h.tagline}</span>
            <span className="hall-tile__count">{t('hall.count', { n: h.count })}</span>
          </Link>
        </li>
      ))}
      <li>
        {unlocked ? (
          <Link to="/salle-secrete" className="hall-tile hall-tile--secret">
            <span className="hall-tile__icon" aria-hidden="true"><Icon name="moon" size={30} /></span>
            <span className="hall-tile__name">{t('secret.tileName')}</span>
            <span className="hall-tile__tagline">{t('secret.tileText')}</span>
            <span className="hall-tile__count">{t('secret.tileCount')}</span>
          </Link>
        ) : (
          <Link to="/salle-secrete" className="hall-tile hall-tile--locked">
            <span className="hall-tile__icon" aria-hidden="true"><Icon name="box" size={30} /></span>
            <span className="hall-tile__name">{t('secret.lockedName')}</span>
            <span className="hall-tile__tagline">{t('secret.lockedText', { n: SECRET_UNLOCK_AT })}</span>
            <span className="hall-tile__count">{t('secret.progress', { n, total: SECRET_UNLOCK_AT })}</span>
          </Link>
        )}
      </li>
    </ul>
  );
}

/**
 * Compteur 2006 → 2046, façon compteur de vitesse : l'aiguille indique « aujourd'hui » (2026).
 * À gauche ce qui est arrivé, à droite ce que le visiteur a vu du futur. Purement décoratif.
 */
const SPEEDO = { cx: 200, cy: 214, from: 2006, to: 2046 };
function yearAngle(year) { // 2006 = à gauche (180°), 2046 = à droite (0°)
  return Math.PI * (1 - (year - SPEEDO.from) / (SPEEDO.to - SPEEDO.from));
}
function polar(r, a) { return [SPEEDO.cx + Math.cos(a) * r, SPEEDO.cy - Math.sin(a) * r]; }
function arcPath(r, y1, y2) {
  const [x1, yy1] = polar(r, yearAngle(y1)), [x2, yy2] = polar(r, yearAngle(y2));
  return `M ${x1} ${yy1} A ${r} ${r} 0 0 1 ${x2} ${yy2}`;
}

function TimeArc() {
  const { t } = useI18n();
  const { cx, cy, from, to } = SPEEDO;
  const now = useFuture() ? 2046 : 2026; // en mode 2046, l'aiguille part à fond vers la droite
  const years = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const needleAngle = ((now - from) / (to - from)) * 180 - 90; // 0° = verticale
  return (
    <figure className="speedo" aria-hidden="true">
      <svg viewBox="0 0 400 290">
        <defs>
          <linearGradient id="speedoBand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--c-past-bg)" />
            <stop offset="0.5" stopColor="var(--c-memory)" />
            <stop offset="1" stopColor="var(--c-future)" />
          </linearGradient>
          <radialGradient id="speedoFace" cx="0.5" cy="1" r="1">
            <stop offset="0" stopColor="rgba(255,255,255,.10)" />
            <stop offset="1" stopColor="rgba(255,255,255,.03)" />
          </radialGradient>
        </defs>

        {/* Cadran : demi-disque et lunette */}
        <path d={`M ${cx - 192} ${cy} A 192 192 0 0 1 ${cx + 192} ${cy} Z`} fill="url(#speedoFace)" />
        <path d={arcPath(192, from, to)} className="speedo__bezel" />
        <line x1={cx - 192} y1={cy} x2={cx + 192} y2={cy} className="speedo__base" />

        {/* Bande colorée passé → présent → futur */}
        <path d={arcPath(158, from, to)} fill="none" stroke="url(#speedoBand)" strokeWidth="7" strokeLinecap="round" />

        {/* Graduations : une par année, plus longues tous les 5 et 10 ans */}
        {years.map((y) => {
          const major = (y - from) % 10 === 0, mid = (y - from) % 5 === 0;
          const a = yearAngle(y);
          const [x1, y1] = polar(major ? 124 : mid ? 132 : 138, a);
          const [x2, y2] = polar(150, a);
          return <line key={y} x1={x1} y1={y1} x2={x2} y2={y2} className={`speedo__tick ${major ? 'is-major' : mid ? 'is-mid' : ''}`} />;
        })}

        {/* Années principales, à l'extérieur de la bande */}
        {years.filter((y) => (y - from) % 10 === 0).map((y) => {
          const end = y === from || y === to; // 2006 et 2046 passent sous la ligne de base, sous le bout de la bande
          const [x, yy] = end ? polar(158, yearAngle(y)) : polar(176, yearAngle(y));
          return <text key={y} x={x} y={end ? yy + 24 : yy + 6} textAnchor="middle" className={`speedo__year ${y === now ? 'is-now' : ''}`}>{y}</text>;
        })}

        {/* Aiguille : balaie depuis 2006 au chargement, puis frémit légèrement */}
        <g className="speedo__needle" style={{ transform: `rotate(${needleAngle}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
          <g className="speedo__needle-idle" style={{ transformOrigin: `${cx}px ${cy}px` }}>
            <path d={`M ${cx - 5} ${cy} L ${cx - 1.2} ${cy - 146} L ${cx + 1.2} ${cy - 146} L ${cx + 5} ${cy} L ${cx + 3} ${cy + 22} L ${cx - 3} ${cy + 22} Z`} className="speedo__needle-body" />
          </g>
        </g>
        <circle cx={cx} cy={cy} r="15" className="speedo__hub" />
        <circle cx={cx} cy={cy} r="5" className="speedo__hub-dot" />

        {/* Sens de lecture, sous le cadran */}
        <text x={cx - 112} y={cy + 62} textAnchor="middle" className="speedo__small">← {t('arc.past')}</text>
        <text x={cx + 112} y={cy + 62} textAnchor="middle" className="speedo__small">{t('arc.future')} →</text>
        <rect x={cx - 38} y={cy + 41} width="76" height="30" rx="4" className="speedo__readout" />
        <text x={cx} y={cy + 63} textAnchor="middle" className="speedo__readout-text">{now}</text>
      </svg>
    </figure>
  );
}
