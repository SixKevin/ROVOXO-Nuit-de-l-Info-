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

/** Arc 2006 → 2046 avec le repère « aujourd'hui ». Purement décoratif. */
function TimeArc() {
  const { t } = useI18n();
  const ticks = Array.from({ length: 41 }, (_, i) => i);
  return (
    <figure className="time-arc" aria-hidden="true">
      <svg viewBox="0 0 400 400">
        <defs>
          <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--c-past-bg)" />
            <stop offset="0.5" stopColor="var(--c-memory)" />
            <stop offset="1" stopColor="var(--c-future)" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="60" />
        {ticks.map((i) => {
          const a = Math.PI * (1 - i / 40);
          const r1 = i % 10 === 0 ? 118 : 128;
          const x1 = 200 + Math.cos(a) * r1, y1 = 230 - Math.sin(a) * r1;
          const x2 = 200 + Math.cos(a) * 140, y2 = 230 - Math.sin(a) * 140;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 20 ? 'var(--c-memory)' : 'rgba(255,255,255,.45)'} strokeWidth={i === 20 ? 3 : i % 10 === 0 ? 2 : 1} />;
        })}
        <path d="M 50 230 A 150 150 0 0 1 350 230" fill="none" stroke="url(#arcGrad)" strokeWidth="6" strokeLinecap="round" className="time-arc__path" />
        <circle cx="200" cy="80" r="9" fill="var(--c-memory)" className="time-arc__now" />
        <text x="200" y="58" textAnchor="middle" className="time-arc__label time-arc__label--now">2026</text>
        <text x="50" y="262" textAnchor="middle" className="time-arc__label">2006</text>
        <text x="350" y="262" textAnchor="middle" className="time-arc__label">2046</text>
        <text x="120" y="300" textAnchor="middle" className="time-arc__small">{t('arc.past')}</text>
        <text x="280" y="300" textAnchor="middle" className="time-arc__small">{t('arc.future')}</text>
      </svg>
    </figure>
  );
}
