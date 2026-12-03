// « Construire 2046 » : l'appel à l'action de fin de visite.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';
import Icon from '../components/Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

const ICONS = { sante: 'heart', energie: 'sun', numerique: 'chip', espace: 'rocket', collectifs: 'hands', insolite: 'spark' };

export default function Build() {
  const { t } = useI18n();
  usePageTitle(t('build.title'));
  const [chosen, setChosen] = useState(null);
  const paths = t('build.paths');
  const path = chosen ? paths[chosen] : null;
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>{t('build.title')}</h1>
        <p className="lead measure">{t('build.lead')}</p>
      </header>

      <div className="build" role="group" aria-label={t('build.group')}>
        {Object.entries(paths).map(([id, p]) => (
          <button key={id} className={`build__pick ${chosen === id ? 'is-active' : ''}`} style={{ '--accent': `var(--hall-${id})` }} aria-pressed={chosen === id} onClick={() => setChosen(id)}>
            <Icon name={ICONS[id]} size={28} />
            <span>{p.title}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {path && (
          <section className="build__result stack" style={{ '--accent': `var(--hall-${chosen})` }} aria-labelledby="build-title">
            <h2 id="build-title">{t('build.steps', { title: path.title })}</h2>
            <ol className="build__steps">
              {path.actions.map((a) => <li key={a}>{a}</li>)}
            </ol>
            <div className="cluster">
              <Link className="btn" to={`/salles/${chosen}`}>{t('build.back')}</Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
