import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePrefs, useReducedMotion } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { useGuide, useGuideContext } from '../components/Guide.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import FadedText from '../components/FadedText.jsx';
import Icon from '../components/Icon.jsx';
import PlateImage, { ImageCredit } from '../components/PlateImage.jsx';
import Slot from '../components/Slot.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { emit } from '../api/client.js';
import { useSpeech } from '../lib/speech.js';
import { detailViewFor } from '../lib/extensions.js';
import { useI18n } from '../i18n/index.jsx';


export default function Exhibit() {
  const { id } = useParams();
  const { data: exhibit, error, loading, reload } = useFetch(`/exhibits/${id}`);
  const related = useFetch(exhibit ? `/exhibits/${id}/related` : null);
  const { restored, restore, visitor } = useVisitor();
  const { prefs, setPref } = usePrefs();
  const { t } = useI18n();
  usePageTitle(exhibit?.title);
  useGuideContext(exhibit);

  // Restauration : le souvenir « se développe » à l'ouverture de la fiche
  const wasRestored = restored.has(id);
  const reduce = useReducedMotion();
  const [developing, setDeveloping] = useState(false);
  useEffect(() => {
    if (!exhibit || !visitor) return;
    emit('visit', { exhibitId: exhibit.id });
    if (restored.has(exhibit.id)) return;
    setDeveloping(true);
    emit('restoring', { exhibitId: exhibit.id, duration: reduce ? 0 : 1400 });
    const t = setTimeout(async () => {
      await restore(exhibit.id);
      setDeveloping(false);
    }, reduce ? 0 : 1400);
    return () => clearTimeout(t);
  }, [exhibit?.id, visitor?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !exhibit) return <div className="page container"><Loading label={t('exhibit.loading')} /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!exhibit) return null;

  const viewProps = { exhibit, related: related.data || [], level: prefs.level, setLevel: (l) => setPref('level', l), visitor, restore };
  const Custom = detailViewFor(exhibit.type);

  return (
    <div className="page" style={{ '--accent': `var(--hall-${exhibit.hall})` }}>
      {Custom ? (
        <ErrorBoundary fallback={null}>
          <Custom {...viewProps} />
        </ErrorBoundary>
      ) : (
        <DefaultView {...viewProps} faded={!wasRestored} developing={developing} />
      )}

      <div className="container">
        <Slot name="exhibit.after" {...viewProps} />
        {related.data?.length > 0 && (
          <section className="section" aria-labelledby="related-title">
            <h2 id="related-title" className="section__title">{t('exhibit.related')}</h2>
            <ul role="list" className="grid-cards">
              {related.data.map((e) => <li key={e.id}><ExhibitCard exhibit={e} /></li>)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function DefaultView({ exhibit, faded, developing }) {
  const { setOpen, setPending } = useGuide();
  const { t } = useI18n();
  const speech = useSpeech();
  const hall = exhibit.hallInfo;
  const readAloud = `${exhibit.title}. ${exhibit.year}. ${exhibit.summary} ${exhibit.story} ${exhibit.impact}`;

  return (
    <article className={`exhibit exhibit--${exhibit.era} ${developing ? 'is-developing' : ''}`}>
      <header className="exhibit__head">
        <div className="container exhibit__head-inner">
          <nav aria-label={t('crumbs')} className="crumbs">
            <Link to="/salles">{t('nav.halls')}</Link> <span aria-hidden="true">/</span>{' '}
            {hall && <><Link to={`/salles/${hall.id}`}>{hall.name}</Link> <span aria-hidden="true">/</span>{' '}</>}
            <span aria-current="page">{exhibit.title}</span>
          </nav>
          <div className="exhibit__plate" role="img" aria-label={exhibit.media?.alt}>
            <PlateImage media={exhibit.media} iconSize={96} strokeWidth={1.1} width={800} />
            <span className="exhibit__year" aria-hidden="true">{exhibit.year}</span>
          </div>
          <div className="exhibit__intro stack">
            <div className="cluster">
              <span className={`badge badge--${exhibit.era}`}>{t(`era.${exhibit.era}`)}</span>
              <span className="badge">{t(`type.${exhibit.type}`)}</span>
              <span className="badge">{t(`origin.${exhibit.origin}`)}</span>
            </div>
            <h1 className="exhibit__title"><FadedText text={exhibit.title} faded={faded} strength={0.35} /></h1>
            <p className="lead"><FadedText text={exhibit.summary} faded={faded} strength={0.45} /></p>
            <p className="exhibit__status" aria-live="polite">
              {developing ? <><span className="dot-pulse" aria-hidden="true" /> {t('exhibit.restoring')}</> : <><Icon name="eye" size={18} /> {t('exhibit.restored')}</>}
            </p>
            <div className="cluster">
              <button className="btn" onClick={() => { setOpen(true); setPending(t('exhibit.askPrompt', { title: exhibit.title })); }}>
                <Icon name="chat" size={20} /> {t('exhibit.ask')}
              </button>
              {speech.supported && (
                <button className="btn btn--ghost" onClick={() => (speech.speaking ? speech.stop() : speech.speak(readAloud))} aria-pressed={speech.speaking}>
                  <Icon name={speech.speaking ? 'pause' : 'volume'} size={20} /> {speech.speaking ? t('exhibit.stop') : t('exhibit.listen')}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container exhibit__body">
        <div className="exhibit__main stack" style={{ '--stack': 'var(--sp-6)' }}>
          {exhibit.era === 'futur' && (
            <p className="notice notice--future"><Icon name="spark" size={20} /> {t('exhibit.future')}</p>
          )}
          <section className="stack">
            <h2>{t('exhibit.story')}</h2>
            <p className="prose">{exhibit.story}</p>
          </section>
          <section className="stack">
            <h2>{t('exhibit.impact')}</h2>
            <p className="prose">{exhibit.impact}</p>
          </section>
          <section className="stack">
            <h2>{t('exhibit.details')}</h2>
            <dl className="details">
              {Object.entries(exhibit.details || {}).map(([k, v]) => (
                <div key={k} className="details__row">
                  <dt>{t(`detail.${k}`)}</dt>
                  <dd>{Array.isArray(v) ? <ul>{v.map((x) => <li key={x}>{x}</li>)}</ul> : v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="exhibit__side stack" aria-label={t('exhibit.info')}>
          <dl className="facts">
            <div><dt>{t('exhibit.year')}</dt><dd>{exhibit.year}</dd></div>
            <div><dt>{t('exhibit.place')}</dt><dd>{exhibit.place}</dd></div>
            <div><dt>{t('exhibit.people')}</dt><dd>{exhibit.people.join(', ')}</dd></div>
            {hall && <div><dt>{t('exhibit.hall')}</dt><dd><Link to={`/salles/${hall.id}`}>{hall.name}</Link></dd></div>}
          </dl>
          {exhibit.tags?.length > 0 && (
            <ul role="list" className="tags" aria-label={t('exhibit.themes')}>
              {exhibit.tags.map((t) => <li key={t}><Link to={`/recherche?q=${encodeURIComponent(t)}`}>{t}</Link></li>)}
            </ul>
          )}
          {exhibit.sources?.length > 0 ? (
            <div className="sources stack" style={{ '--stack': 'var(--sp-2)' }}>
              <h2 className="sources__title">{t('exhibit.sources')}</h2>
              <ul>
                {exhibit.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}<span className="sr-only">{t('exhibit.newTab')}</span></a></li>)}
              </ul>
            </div>
          ) : (
            <p className="sources__fiction">{t('exhibit.noSource')}</p>
          )}
          <ImageCredit media={exhibit.media} />
        </aside>
      </div>
    </article>
  );
}
