import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../components/Layout.jsx';
import MemoryGauge from '../components/MemoryGauge.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import Slot from '../components/Slot.jsx';
import { Loading, ErrorState } from '../components/States.jsx';

const TITLE = 'Le Musée des Souvenirs du Futur';

export default function Home() {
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
              <span aria-hidden="true" className="develop">
                {[...TITLE].map((c, i) => (
                  <span key={i} style={{ '--i': i }}>{c}</span>
                ))}
              </span>
            </h1>
            <div className="hero__story stack">
              <p>Vous avez tapé n'importe quoi dans le prompt d'une obscure IA. Vous vous êtes réveillé en 2046.</p>
              <p>Vous en êtes revenu avec vingt ans de réussites de l'Humanité plein la tête. Mais ces souvenirs s'effacent déjà : chaque pièce que vous visitez est restaurée, pour vous et pour tous les autres visiteurs.</p>
            </div>
            <div className="cluster hero__cta">
              <Link className="btn btn--memory" to="/salles">Entrer dans le musée</Link>
              <Link className="btn btn--ghost hero__ghost" to="/visites/express">Suivre la visite express (5 min)</Link>
            </div>
          </div>
          <TimeArc />
        </div>
      </section>

      <section className="section container" aria-labelledby="mem-title">
        <div className="memory-block">
          <div className="stack">
            <h2 id="mem-title">Aidez Écho à se souvenir</h2>
            <p className="measure">Les pièces pâlies sont des souvenirs en train de disparaître. Ouvrez-les pour les restaurer : chaque visite compte pour la mémoire collective du musée.</p>
          </div>
          <MemoryGauge total={total} />
        </div>
      </section>

      <section className="section container" aria-labelledby="halls-title">
        <div className="section__head">
          <h2 id="halls-title">Six salles, quarante ans</h2>
          <Link to="/salles">Voir toutes les salles</Link>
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
                <p className="kicker"><Icon name="clock" size={18} /> Exposition éphémère, jusqu'à minuit</p>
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
            <h2 id="tours-title">Se laisser guider</h2>
            <Link to="/visites">Toutes les visites</Link>
          </div>
          <ul role="list" className="tour-list">
            {tours.data.map((t) => (
              <li key={t.id}>
                <Link to={`/visites/${t.id}`} className="tour-item">
                  <span className="tour-item__dur">{t.duration} min</span>
                  <span className="tour-item__title">{t.title}</span>
                  <span className="tour-item__intro">{t.intro}</span>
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
  return (
    <ul role="list" className="hall-grid">
      {halls.map((h) => (
        <li key={h.id}>
          <Link to={`/salles/${h.id}`} className="hall-tile" style={{ '--accent': `var(${h.accent})` }}>
            <span className="hall-tile__icon" aria-hidden="true"><Icon name={h.icon} size={30} /></span>
            <span className="hall-tile__name">{h.name}</span>
            <span className="hall-tile__tagline">{h.tagline}</span>
            <span className="hall-tile__count">{h.count} pièce{h.count > 1 ? 's' : ''}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Arc 2006 → 2046 avec le repère « aujourd'hui ». Purement décoratif. */
function TimeArc() {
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
        <text x="120" y="300" textAnchor="middle" className="time-arc__small">ce qui est arrivé</text>
        <text x="280" y="300" textAnchor="middle" className="time-arc__small">ce que j'ai vu</text>
      </svg>
    </figure>
  );
}
