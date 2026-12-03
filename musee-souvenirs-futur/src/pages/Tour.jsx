import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import Icon from '../components/Icon.jsx';
import { emit } from '../api/client.js';
import { useSpeech } from '../lib/speech.js';
import { useI18n } from '../i18n/index.jsx';

export default function Tour() {
  const { id } = useParams();
  const custom = id === 'sur-mesure';
  const fetched = useFetch(custom ? null : `/tours/${id}`);
  const customTour = custom ? readCustomTour() : null;
  const { data: tour, error, loading, reload } = custom
    ? { data: customTour, error: customTour ? null : { status: 404 }, loading: false, reload: () => {} }
    : fetched;
  const { restore } = useVisitor();
  const speech = useSpeech();
  const { t } = useI18n();
  const [step, setStep] = useState(-1); // -1 = introduction
  const headingRef = useRef(null);
  usePageTitle(tour?.title);

  const total = tour?.steps.length || 0;
  const done = step >= total;
  const current = step >= 0 && !done ? tour.steps[step] : null;

  useEffect(() => {
    if (current) restore(current.exhibitId);
    if (done && tour) emit('tour-complete', { tourId: tour.id });
    speech.stop();
    headingRef.current?.focus();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !tour) return <div className="page container"><Loading /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!tour) return null;

  const go = (n) => setStep(Math.max(-1, Math.min(total, n)));

  return (
    <div className="page container--narrow tour">
      <nav aria-label={t('crumbs')} className="crumbs"><Link to="/visites">{t('tours.title')}</Link> <span aria-hidden="true">/</span> <span aria-current="page">{tour.title}</span></nav>

      <ol className="tour__progress" role="list" aria-label={t('tour.progress')}>
        {tour.steps.map((s, i) => (
          <li key={s.exhibitId} className={i < step ? 'is-done' : i === step ? 'is-current' : ''}>
            <span className="sr-only">{t('tour.stepSr', { i: i + 1, title: s.exhibit.title, state: i < step ? 'done' : i === step ? 'current' : '' })}</span>
          </li>
        ))}
      </ol>

      <div className="tour__stage" aria-live="polite">
        {step === -1 && (
          <div className="stack">
            <p className="tour__count">{t('tour.intro', { n: total, d: tour.duration })}</p>
            <h1 ref={headingRef} tabIndex={-1}>{tour.title}</h1>
            <p className="lead">{tour.intro}</p>
            <div className="cluster">
              <button className="btn btn--memory" onClick={() => go(0)}>{t('tour.start')}</button>
            </div>
          </div>
        )}

        {current && (
          <div className="stack" style={{ '--accent': `var(--hall-${current.exhibit.hall})` }}>
            <p className="tour__count">{t('tour.step', { i: step + 1, n: total })}</p>
            <h1 ref={headingRef} tabIndex={-1} className="tour__title">{current.exhibit.title}</h1>
            <div className="tour__card">
              <span className="tour__icon" aria-hidden="true"><Icon name={current.exhibit.media?.icon} size={56} strokeWidth={1.3} /></span>
              <div className="stack" style={{ '--stack': 'var(--sp-2)' }}>
                <div className="cluster">
                  <span className={`badge badge--${current.exhibit.era}`}>{t(`era.${current.exhibit.era}`)}</span>
                  <span className="badge">{current.exhibit.year}</span>
                  <span className="badge">{t(`type.${current.exhibit.type}`)}</span>
                </div>
                <p>{current.exhibit.summary}</p>
                <Link to={`/pieces/${current.exhibit.id}`}>{t('tour.full')}</Link>
              </div>
            </div>
            <blockquote className="tour__narration">
              <p>{current.narration}</p>
              <footer>Écho</footer>
            </blockquote>
            {speech.supported && (
              <button className="btn btn--ghost btn--small" onClick={() => (speech.speaking ? speech.stop() : speech.speak(current.narration))} aria-pressed={speech.speaking}>
                <Icon name={speech.speaking ? 'pause' : 'volume'} size={18} /> {speech.speaking ? t('tour.stop') : t('tour.listen')}
              </button>
            )}
          </div>
        )}

        {done && (
          <div className="stack">
            <p className="tour__count">{t('tour.done')}</p>
            <h1 ref={headingRef} tabIndex={-1}>{t('tour.doneTitle', { n: total })}</h1>
            <p className="lead">{t('tour.doneText')}</p>
            <div className="cluster">
              <Link className="btn btn--memory" to="/construire">{t('footer.build')}</Link>
              <Link className="btn btn--ghost" to="/visites">{t('tour.other')}</Link>
            </div>
          </div>
        )}
      </div>

      {step >= 0 && (
        <div className="tour__nav">
          <button className="btn btn--ghost" onClick={() => go(step - 1)}>
            <Icon name="arrowLeft" size={20} /> {step === 0 ? t('tour.prevIntro') : t('tour.prev')}
          </button>
          {!done && (
            <button className="btn" onClick={() => go(step + 1)}>
              {step === total - 1 ? t('tour.finish') : t('tour.next')} <Icon name="arrowRight" size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Visite sur mesure : générée sur la page Visites et gardée le temps de la session. */
function readCustomTour() {
  try {
    return JSON.parse(sessionStorage.getItem('msf.customTour') || 'null');
  } catch {
    return null;
  }
}
