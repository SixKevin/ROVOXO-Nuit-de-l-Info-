// Salle secrète « 20 ans de Nuit de l'Info » : se débloque en restaurant des souvenirs ou par le saut temporel.
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import Icon from '../components/Icon.jsx';
import { useSecretUnlocked, SECRET_UNLOCK_AT } from '../lib/secret.js';
import { useI18n } from '../i18n/index.jsx';

export default function SecretRoom() {
  const unlocked = useSecretUnlocked();
  const { restored } = useVisitor();
  const { t } = useI18n();
  usePageTitle(unlocked ? t('secret.doc') : t('secret.lockedDoc'));

  if (!unlocked) {
    const n = Math.min(restored.size, SECRET_UNLOCK_AT);
    return (
      <div className="page container--narrow stack secret-locked">
        <Icon name="box" size={48} />
        <h1>{t('secret.lockedTitle')}</h1>
        <p className="lead">{t('secret.lockedLead', { n: SECRET_UNLOCK_AT })}</p>
        <p className="secret-locked__count">{t('secret.lockedCount', { n, total: SECRET_UNLOCK_AT })}</p>
        <div className="cluster">
          <Link className="btn" to="/salles">{t('secret.continue')}</Link>
        </div>
      </div>
    );
  }
  return <SecretContent />;
}

function SecretContent() {
  const { t } = useI18n();
  const { data, error, loading, reload } = useFetch('/secret-room');
  if (loading && !data) return <div className="page container"><Loading label={t('secret.loading')} /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data) return null;
  return (
    <div className="secret">
      <header className="secret__head">
        <div className="container--narrow stack">
          <p className="secret__kicker"><Icon name="moon" size={20} /> {t('secret.kicker')}</p>
          <h1>{data.title}</h1>
          <p className="lead">{data.intro}</p>
        </div>
      </header>
      <ol className="secret__gallery container--narrow" role="list">
        {data.items.map((it) => (
          <li key={it.id} className={`secret__item secret__item--${it.era}`}>
            <div className="secret__frame" aria-hidden="true">
              <Icon name={it.icon} size={44} strokeWidth={1.3} />
              <span>{it.year}</span>
            </div>
            <article className="stack" style={{ '--stack': 'var(--sp-3)' }}>
              <div className="cluster">
                <span className={`badge badge--${it.era}`}>{t(`era.${it.era}`)}</span>
                <span className="badge">{it.year}</span>
              </div>
              <h2>{it.title}</h2>
              <p className="secret__summary">{it.summary}</p>
              <p>{it.story}</p>
              {it.sources?.length > 0 && (
                <p className="secret__source">
                  {t('secret.source')} {it.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}<span className="sr-only">{t('exhibit.newTab')}</span></a>)}
                </p>
              )}
            </article>
          </li>
        ))}
      </ol>
      <div className="container--narrow secret__end stack">
        <p className="lead">{t('secret.end')}</p>
        <div className="cluster">
          <Link className="btn btn--memory" to="/construire">{t('footer.build')}</Link>
          <Link className="btn btn--ghost" to="/salles">{t('secret.back')}</Link>
        </div>
      </div>
    </div>
  );
}
