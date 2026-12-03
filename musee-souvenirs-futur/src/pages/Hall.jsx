import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState, Empty } from '../components/States.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import { ENUM_TYPES, ENUM_ERAS } from '../lib/labels.js';
import { useI18n } from '../i18n/index.jsx';

export default function Hall() {
  const { id } = useParams();
  const { data, error, loading, reload } = useFetch(`/halls/${id}`);
  const { restored } = useVisitor();
  const { t } = useI18n();
  const [era, setEra] = useState('');
  const [type, setType] = useState('');
  usePageTitle(data?.name);

  const items = useMemo(
    () => (data?.exhibits || []).filter((e) => (!era || e.era === era) && (!type || e.type === type)),
    [data, era, type]
  );

  if (loading && !data) return <div className="page container"><Loading /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data) return null;

  const done = data.exhibits.filter((e) => restored.has(e.id)).length;

  return (
    <div className="page" style={{ '--accent': `var(${data.accent})` }}>
      <header className="hall-head">
        <div className="container stack">
          <nav aria-label={t('crumbs')} className="crumbs"><Link to="/salles">{t('nav.halls')}</Link> <span aria-hidden="true">/</span> <span aria-current="page">{data.name}</span></nav>
          <div className="hall-head__title">
            <span className="hall-head__icon" aria-hidden="true"><Icon name={data.icon} size={40} /></span>
            <h1>{data.name}</h1>
          </div>
          <p className="lead measure">{data.description}</p>
          <p className="hall-head__progress">{t('hall.progress', { n: done, total: data.exhibits.length })}</p>
        </div>
      </header>

      <div className="container">
        <form className="filters" aria-label={t('filters.label')} onSubmit={(e) => e.preventDefault()}>
          <label>
            <span>{t('filters.era')}</span>
            <select value={era} onChange={(e) => setEra(e.target.value)}>
              <option value="">{t('filters.all')}</option>
              {ENUM_ERAS.map((k) => <option key={k} value={k}>{t(`era.${k}`)}</option>)}
            </select>
          </label>
          <label>
            <span>{t('filters.type')}</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">{t('filters.allTypes')}</option>
              {ENUM_TYPES.map((k) => <option key={k} value={k}>{t(`type.${k}`)}</option>)}
            </select>
          </label>
          <p className="filters__count" aria-live="polite">{t('filters.count', { n: items.length })}</p>
        </form>

        {items.length ? (
          <ul role="list" className="grid-cards">
            {items.map((e) => <li key={e.id}><ExhibitCard exhibit={e} headingLevel={2} /></li>)}
          </ul>
        ) : (
          <Empty title={t('filters.emptyTitle')}>
            <p>{t('filters.emptyText')}</p>
            <button className="btn" onClick={() => { setEra(''); setType(''); }}>{t('filters.reset')}</button>
          </Empty>
        )}
      </div>
    </div>
  );
}
