import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import FadedText from '../components/FadedText.jsx';
import Icon from '../components/Icon.jsx';
import { TYPE_LABELS } from '../lib/labels.js';

export default function Timeline() {
  usePageTitle('La frise 2006–2046');
  const { data, error, loading, reload } = useFetch('/timeline');
  const { restored } = useVisitor();
  const [era, setEra] = useState('');

  const years = (data || []).filter((y) => !era || y.era === era);
  const firstFuture = years.findIndex((y) => y.era === 'futur');

  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>La frise, de 2006 à 2046</h1>
        <p className="lead measure">À gauche de 2026, ce qui est vraiment arrivé. Au-delà, ce qu'Écho a vu en 2046. Suivez le fil.</p>
        <div className="seg" role="group" aria-label="Filtrer par époque">
          {[['', 'Tout'], ['passe', 'Réel'], ['futur', 'Souvenirs du futur']].map(([v, l]) => (
            <button key={v} className={`seg__btn ${era === v ? 'is-active' : ''}`} aria-pressed={era === v} onClick={() => setEra(v)}>{l}</button>
          ))}
        </div>
      </header>

      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <ol className="timeline" role="list">
          {years.map((y, i) => (
            <li key={y.year} className={`timeline__year timeline__year--${y.era}`}>
              {i === firstFuture && (
                <div className="timeline__now" role="separator" aria-label="Aujourd'hui, 2026 : au-delà commencent les souvenirs du futur">
                  <span>Aujourd'hui, 2026</span>
                  <span className="timeline__now-sub">Au-delà, ce sont mes souvenirs du futur</span>
                </div>
              )}
              <h2 className="timeline__label">{y.year}</h2>
              <ul role="list" className="timeline__items">
                {y.items.map((e) => (
                  <li key={e.id} style={{ '--accent': `var(--hall-${e.hall})` }}>
                    <Link to={`/pieces/${e.id}`} className="tl-item">
                      <span className="tl-item__icon" aria-hidden="true"><Icon name={e.media?.icon} size={26} /></span>
                      <span className="tl-item__text">
                        <span className="tl-item__title"><FadedText text={e.title} faded={!restored.has(e.id)} strength={0.3} /></span>
                        <span className="tl-item__kind">{TYPE_LABELS[e.type]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
