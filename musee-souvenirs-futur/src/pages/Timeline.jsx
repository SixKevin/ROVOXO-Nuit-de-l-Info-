import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import FadedText from '../components/FadedText.jsx';
import Icon from '../components/Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function Timeline() {
  const { t } = useI18n();
  usePageTitle(t('timeline.docTitle'));
  const { data, error, loading, reload } = useFetch('/timeline');
  const { restored } = useVisitor();
  const [era, setEra] = useState('');

  const years = (data || []).filter((y) => !era || y.era === era);
  const firstFuture = years.findIndex((y) => y.era === 'futur');

  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>{t('timeline.title')}</h1>
        <p className="lead measure">{t('timeline.lead')}</p>
        <div className="seg" role="group" aria-label={t('timeline.filter')}>
          {[['', t('timeline.all')], ['passe', t('timeline.past')], ['futur', t('timeline.future')]].map(([v, l]) => (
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
                <div className="timeline__now" role="separator" aria-label={`${t('timeline.now')} : ${t('timeline.nowSub')}`}>
                  <span>{t('timeline.now')}</span>
                  <span className="timeline__now-sub">{t('timeline.nowSub')}</span>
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
                        <span className="tl-item__kind">{t(`type.${e.type}`)}</span>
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
