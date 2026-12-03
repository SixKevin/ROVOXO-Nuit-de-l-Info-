import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import Icon from '../components/Icon.jsx';
import { emit } from '../api/client.js';
import { useSpeech } from '../lib/speech.js';
import { TYPE_LABELS, ERA_LABELS } from '../lib/labels.js';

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
      <nav aria-label="Fil d'Ariane" className="crumbs"><Link to="/visites">Visites guidées</Link> <span aria-hidden="true">/</span> <span aria-current="page">{tour.title}</span></nav>

      <ol className="tour__progress" role="list" aria-label="Progression de la visite">
        {tour.steps.map((s, i) => (
          <li key={s.exhibitId} className={i < step ? 'is-done' : i === step ? 'is-current' : ''}>
            <span className="sr-only">Étape {i + 1} : {s.exhibit.title}{i < step ? ', vue' : i === step ? ', en cours' : ''}</span>
          </li>
        ))}
      </ol>

      <div className="tour__stage" aria-live="polite">
        {step === -1 && (
          <div className="stack">
            <p className="tour__count">{total} étapes, environ {tour.duration} minutes</p>
            <h1 ref={headingRef} tabIndex={-1}>{tour.title}</h1>
            <p className="lead">{tour.intro}</p>
            <div className="cluster">
              <button className="btn btn--memory" onClick={() => go(0)}>Commencer la visite</button>
            </div>
          </div>
        )}

        {current && (
          <div className="stack" style={{ '--accent': `var(--hall-${current.exhibit.hall})` }}>
            <p className="tour__count">Étape {step + 1} sur {total}</p>
            <h1 ref={headingRef} tabIndex={-1} className="tour__title">{current.exhibit.title}</h1>
            <div className="tour__card">
              <span className="tour__icon" aria-hidden="true"><Icon name={current.exhibit.media?.icon} size={56} strokeWidth={1.3} /></span>
              <div className="stack" style={{ '--stack': 'var(--sp-2)' }}>
                <div className="cluster">
                  <span className={`badge badge--${current.exhibit.era}`}>{ERA_LABELS[current.exhibit.era]}</span>
                  <span className="badge">{current.exhibit.year}</span>
                  <span className="badge">{TYPE_LABELS[current.exhibit.type]}</span>
                </div>
                <p>{current.exhibit.summary}</p>
                <Link to={`/pieces/${current.exhibit.id}`}>Voir la fiche complète</Link>
              </div>
            </div>
            <blockquote className="tour__narration">
              <p>{current.narration}</p>
              <footer>Écho</footer>
            </blockquote>
            {speech.supported && (
              <button className="btn btn--ghost btn--small" onClick={() => (speech.speaking ? speech.stop() : speech.speak(current.narration))} aria-pressed={speech.speaking}>
                <Icon name={speech.speaking ? 'pause' : 'volume'} size={18} /> {speech.speaking ? 'Arrêter' : 'Écouter Écho'}
              </button>
            )}
          </div>
        )}

        {done && (
          <div className="stack">
            <p className="tour__count">Visite terminée</p>
            <h1 ref={headingRef} tabIndex={-1}>Vous avez restauré {total} souvenirs</h1>
            <p className="lead">Merci. Grâce à vous, ces réussites ne s'effaceront pas. Reste une question : laquelle de celles de 2046 allez-vous commencer ?</p>
            <div className="cluster">
              <Link className="btn btn--memory" to="/construire">Construire 2046</Link>
              <Link className="btn btn--ghost" to="/visites">Choisir une autre visite</Link>
            </div>
          </div>
        )}
      </div>

      {step >= 0 && (
        <div className="tour__nav">
          <button className="btn btn--ghost" onClick={() => go(step - 1)}>
            <Icon name="arrowLeft" size={20} /> {step === 0 ? 'Introduction' : 'Étape précédente'}
          </button>
          {!done && (
            <button className="btn" onClick={() => go(step + 1)}>
              {step === total - 1 ? 'Terminer la visite' : 'Étape suivante'} <Icon name="arrowRight" size={20} />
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
