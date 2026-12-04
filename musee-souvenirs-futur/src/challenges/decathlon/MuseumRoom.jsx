// La salle du vélo : présentation « pièce de musée » (maquette de l'équipe),
// avec le niveau choisi dans une fenêtre à l'entrée de la salle.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { useSpeech } from './speech.js';
import DkIcon from './DkIcon.jsx';
import LevelDialog from './LevelDialog.jsx';
import Comfort from './Comfort.jsx';
import { readAloudText, visibleSpecs } from './engine.js';
import orbitVitrine from './assets/orbit-vitrine.jpg';
import { imageUrl, ImageCredit } from '../../components/PlateImage.jsx';

const HERO_IMAGES = { 'orbit-vitrine': orbitVitrine };

export default function MuseumRoom({ ctx, prefs, setPrefs, message, detail }) {
  const { product, profile, t } = ctx;
  const [dialog, setDialog] = useState(!prefs.chosen);
  const speech = useSpeech();
  const hero = HERO_IMAGES[product.media.hero] || (product.media.image ? imageUrl(product.media.image.file, 1280) : null);
  const expert = profile === 'expert';

  // Fiche technique résumée : 4 lignes, en langage clair pour le débutant.
  const specs = visibleSpecs(product, profile).groups.flatMap(([, list]) => list).slice(0, 4);
  const voices = [...product.reviews].sort((a, b) => (b.profile === profile) - (a.profile === profile) || b.helpful - a.helpful).slice(0, 2);
  const last = product.timeline.length - 1;
  const classes = ['dk', 'dk-room', `dk--${product.theme}`, `dk--${profile}`, prefs.calm && 'dk--calm', prefs.dys && 'dk--dys'].filter(Boolean).join(' ');

  return (
    <article className={classes} aria-labelledby="dk-title">
      <LevelDialog open={dialog} productName={product.displayName || product.name} current={profile}
        onChoose={(p) => { setPrefs('profile', p); setDialog(false); }}
        onClose={() => { if (!prefs.chosen) setPrefs('profile', profile); setDialog(false); }} />

      {/* ------------------------------------------------ Vitrine */}
      <header className={`dk-room__hero ${hero ? 'has-image' : ''}`}>
        {hero ? (
          <img className="dk-room__img" src={hero} alt={product.media.alt} />
        ) : (
          <div className="dk-room__plate dk-plate" role="img" aria-label={product.media.alt}>
            <DkIcon name={product.media.icon} size={140} strokeWidth={1} />
            <span className="dk-plate__year" aria-hidden="true">{product.year}</span>
          </div>
        )}
        <div className="container dk-room__hero-inner">
          <Link to="/vestiaire" className="dk-room__back"><Icon name="arrowLeft" size={20} /> {t('room.back')}</Link>
          <h1 id="dk-title" className="dk-room__title">{product.displayName || product.name}</h1>
          <p className="dk-room__subtitle">{product.subtitle}</p>
          <p className="dk-room__collection"><Icon name="leaf" size={16} /> {product.collection}</p>
          <div className="dk-room__actions">
            <button type="button" className="dk-room__level" onClick={() => setDialog(true)} aria-haspopup="dialog">
              {t('room.level', { l: t(`profile.${profile}`).toLowerCase() })} · <span>{t('room.change')}</span>
            </button>
            {speech.supported && (
              <button type="button" className="dk-room__level" aria-pressed={speech.speaking}
                onClick={() => (speech.speaking ? speech.stop() : speech.speak(readAloudText(product, profile, t)))}>
                <Icon name={speech.speaking ? 'pause' : 'volume'} size={16} /> {speech.speaking ? t('tools.stop') : t('tools.listen')}
              </button>
            )}
            <Comfort prefs={prefs} setPrefs={setPrefs} className="dk-room__comfort" />
          </div>
        </div>
      </header>

      {product.media.image && !product.media.hero && (
        <div className="container"><ImageCredit media={product.media} /></div>
      )}
      {product.era === 'futur' && product.note && (
        <div className="container"><p className="notice notice--future dk-room__note"><Icon name="spark" size={20} /> {product.note}</p></div>
      )}

      {/* ------------------------------------------------ Histoire + fiche technique */}
      <div className="container dk-room__grid">
        <section className="dk-room__story" aria-labelledby="dk-story-t">
          <h2 id="dk-story-t" className="dk-room__h2"><DkIcon name="book" size={30} strokeWidth={1.4} /> {t('room.story')}</h2>
          {product.story[profile].map((p) => <p key={p}>{p}</p>)}
          <blockquote className="dk-room__quote"><p>« {product.quote} »</p></blockquote>
        </section>

        <aside className="dk-room__card" aria-labelledby="dk-card-t">
          <h2 id="dk-card-t" className="dk-room__h2 dk-room__h2--small"><DkIcon name="gear" size={26} strokeWidth={1.4} /> {t('room.specs')}</h2>
          <dl>
            {specs.map((s) => (
              <div key={s.label}>
                <dt>{s.label === 'Type' ? s.group : s.label}</dt>
                <dd>{expert ? s.value : (s.plain || s.value)}</dd>
              </div>
            ))}
          </dl>
          <a href="#dk-specs" className="btn dk-room__more">{t('room.more')} <Icon name="arrowRight" size={18} /></a>
        </aside>
      </div>

      {/* ------------------------------------------------ Chronologie */}
      <section className="container dk-room__block" aria-labelledby="dk-time-t">
        <h2 id="dk-time-t" className="dk-room__h2"><Icon name="clock" size={30} strokeWidth={1.4} /> {t('room.timeline')}</h2>
        <ol className="dk-timeline">
          {product.timeline.map((s, i) => (
            <li key={s.year} className={i === last ? 'is-last' : ''} aria-current={i === last ? 'step' : undefined}>
              <span className="dk-timeline__dot" aria-hidden="true" />
              <span className="dk-timeline__year">{s.year}</span>
              <span className="dk-timeline__label">{s.label}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------ Impact + témoignages */}
      <div className="container dk-room__two">
        <section aria-labelledby="dk-impact-t">
          <h2 id="dk-impact-t" className="dk-room__h2"><DkIcon name="bars" size={28} strokeWidth={1.8} /> {t('room.impact')}</h2>
          <div className="dk-room__impact">
            <span className="dk-room__leaf" aria-hidden="true"><Icon name="leaf" size={52} strokeWidth={1.4} /></span>
            <p>{product.impact[profile]}</p>
          </div>
        </section>
        <section aria-labelledby="dk-voices-t">
          <h2 id="dk-voices-t" className="dk-room__h2"><Icon name="chat" size={28} strokeWidth={1.4} /> {t('room.voices', { y: product.year })}</h2>
          <ul role="list" className="dk-voices">
            {voices.map((r) => (
              <li key={r.id}>
                <span className="dk-voices__avatar" aria-hidden="true">{r.author.charAt(0)}</span>
                <figure>
                  <blockquote><p>« {r.title} »</p></blockquote>
                  <figcaption>— {r.author.replace(/\s*\(\d+\)/, '')}, {t(`profile.${r.profile}`).toLowerCase()}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ------------------------------------------------ Regard du musée */}
      <div className="container">
        <section className="dk-room__regard" aria-labelledby="dk-regard-t">
          <h2 id="dk-regard-t" className="dk-room__h2"><DkIcon name="museum" size={34} strokeWidth={1.4} /> {t('room.regard')}</h2>
          <p>{product.regard}</p>
          <a href="#dk-detail" className="btn dk-room__detail-btn"><Icon name="eye" size={18} /> {t('room.detail')} <Icon name="arrowRight" size={18} /></a>
        </section>
      </div>

      {/* ------------------------------------------------ La salle en détail (défi complet) */}
      <section id="dk-detail" className="container dk-room__detail" aria-labelledby="dk-detail-t">
        <h2 id="dk-detail-t" className="dk-room__h2">{t('room.detailTitle')}</h2>
        <p className="lead">{t('room.detailLead')}</p>
        {detail}
      </section>

      <p className="sr-only" role="status" aria-live="polite">{message}</p>
    </article>
  );
}
