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
import Slot from '../components/Slot.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { emit } from '../api/client.js';
import { useSpeech } from '../lib/speech.js';
import { detailViewFor } from '../lib/extensions.js';
import { TYPE_LABELS, ORIGIN_LABELS, ERA_LABELS } from '../lib/labels.js';

const DETAIL_LABELS = {
  inventor: 'Inventeur ou inventrice', howItWorks: 'Comment ça marche', materials: 'Ce qu\'il y a dedans',
  field: 'Domaine', method: 'La méthode', before: 'Avant', after: 'Après',
  adoption: 'Adoption', scale: 'Ampleur', users: 'Qui s\'en sert',
  team: 'L\'équipe', steps: 'Les étapes', obstacles: 'Les obstacles'
};

export default function Exhibit() {
  const { id } = useParams();
  const { data: exhibit, error, loading, reload } = useFetch(`/exhibits/${id}`);
  const related = useFetch(exhibit ? `/exhibits/${id}/related` : null);
  const { restored, restore, visitor } = useVisitor();
  const { prefs, setPref } = usePrefs();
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
    const t = setTimeout(async () => {
      await restore(exhibit.id);
      setDeveloping(false);
    }, reduce ? 0 : 1400);
    return () => clearTimeout(t);
  }, [exhibit?.id, visitor?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !exhibit) return <div className="page container"><Loading label="Le souvenir remonte à la surface…" /></div>;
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
            <h2 id="related-title" className="section__title">Ces souvenirs sont liés</h2>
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
  const speech = useSpeech();
  const hall = exhibit.hallInfo;
  const readAloud = `${exhibit.title}. ${exhibit.year}. ${exhibit.summary} ${exhibit.story} ${exhibit.impact}`;

  return (
    <article className={`exhibit exhibit--${exhibit.era} ${developing ? 'is-developing' : ''}`}>
      <header className="exhibit__head">
        <div className="container exhibit__head-inner">
          <nav aria-label="Fil d'Ariane" className="crumbs">
            <Link to="/salles">Les salles</Link> <span aria-hidden="true">/</span>{' '}
            {hall && <><Link to={`/salles/${hall.id}`}>{hall.name}</Link> <span aria-hidden="true">/</span>{' '}</>}
            <span aria-current="page">{exhibit.title}</span>
          </nav>
          <div className="exhibit__plate" role="img" aria-label={exhibit.media?.alt}>
            <Icon name={exhibit.media?.icon} size={96} strokeWidth={1.1} />
            <span className="exhibit__year" aria-hidden="true">{exhibit.year}</span>
          </div>
          <div className="exhibit__intro stack">
            <div className="cluster">
              <span className={`badge badge--${exhibit.era}`}>{ERA_LABELS[exhibit.era]}</span>
              <span className="badge">{TYPE_LABELS[exhibit.type]}</span>
              <span className="badge">{ORIGIN_LABELS[exhibit.origin]}</span>
            </div>
            <h1 className="exhibit__title"><FadedText text={exhibit.title} faded={faded} strength={0.35} /></h1>
            <p className="lead"><FadedText text={exhibit.summary} faded={faded} strength={0.45} /></p>
            <p className="exhibit__status" aria-live="polite">
              {developing ? <><span className="dot-pulse" aria-hidden="true" /> Restauration du souvenir…</> : <><Icon name="eye" size={18} /> Souvenir restauré. Merci, Écho s'en souviendra.</>}
            </p>
            <div className="cluster">
              <button className="btn" onClick={() => { setOpen(true); setPending(`Raconte-moi « ${exhibit.title} »`); }}>
                <Icon name="chat" size={20} /> Demander à Écho
              </button>
              {speech.supported && (
                <button className="btn btn--ghost" onClick={() => (speech.speaking ? speech.stop() : speech.speak(readAloud))} aria-pressed={speech.speaking}>
                  <Icon name={speech.speaking ? 'pause' : 'volume'} size={20} /> {speech.speaking ? 'Arrêter la lecture' : 'Écouter la fiche'}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container exhibit__body">
        <div className="exhibit__main stack" style={{ '--stack': 'var(--sp-6)' }}>
          {exhibit.era === 'futur' && (
            <p className="notice notice--future"><Icon name="spark" size={20} /> Ce souvenir vient de 2046 : il est imaginé. Personne ne sait encore s'il se réalisera. Peut-être grâce à vous ?</p>
          )}
          <section className="stack">
            <h2>L'aventure humaine</h2>
            <p className="prose">{exhibit.story}</p>
          </section>
          <section className="stack">
            <h2>Ce que ça a changé</h2>
            <p className="prose">{exhibit.impact}</p>
          </section>
          <section className="stack">
            <h2>Dans le détail</h2>
            <dl className="details">
              {Object.entries(exhibit.details || {}).map(([k, v]) => (
                <div key={k} className="details__row">
                  <dt>{DETAIL_LABELS[k] || k}</dt>
                  <dd>{Array.isArray(v) ? <ul>{v.map((x) => <li key={x}>{x}</li>)}</ul> : v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="exhibit__side stack" aria-label="Informations">
          <dl className="facts">
            <div><dt>Année</dt><dd>{exhibit.year}</dd></div>
            <div><dt>Lieu</dt><dd>{exhibit.place}</dd></div>
            <div><dt>Personnes</dt><dd>{exhibit.people.join(', ')}</dd></div>
            {hall && <div><dt>Salle</dt><dd><Link to={`/salles/${hall.id}`}>{hall.name}</Link></dd></div>}
          </dl>
          {exhibit.tags?.length > 0 && (
            <ul role="list" className="tags" aria-label="Thèmes">
              {exhibit.tags.map((t) => <li key={t}><Link to={`/recherche?q=${encodeURIComponent(t)}`}>{t}</Link></li>)}
            </ul>
          )}
          {exhibit.sources?.length > 0 ? (
            <div className="sources stack" style={{ '--stack': 'var(--sp-2)' }}>
              <h2 className="sources__title">Sources</h2>
              <ul>
                {exhibit.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}<span className="sr-only"> (nouvel onglet)</span></a></li>)}
              </ul>
            </div>
          ) : (
            <p className="sources__fiction">Aucune source : ce souvenir n'a pas encore eu lieu.</p>
          )}
        </aside>
      </div>
    </article>
  );
}
