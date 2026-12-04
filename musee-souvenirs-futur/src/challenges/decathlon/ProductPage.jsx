// LA FICHE CAMÉLÉON — composant principal du défi Decathlon.
// Une seule page, trois présentations, toutes dans la direction artistique du musée :
//   essentiel  → un cartel : une colonne, un tarif façon catalogue, l'essentiel
//   technique  → une fiche d'inventaire : bandeau vert forêt, colonne latérale, tableaux
//   futur      → la même fiche, avec les codes « souvenir du futur » du musée
// Le profil (débutant / expert) change ensuite les textes, les caractéristiques et l'ordre des modules.
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch.js';
import { usePrefs } from '../../hooks/usePrefs.jsx';
import { usePageTitle } from '../../components/Layout.jsx';
import { Loading, ErrorState } from '../../components/States.jsx';
import Icon from '../../components/Icon.jsx';
import { useSpeech } from './speech.js';
import { useDk } from './i18n.js';
import { useDkPrefs } from './prefs.js';
import MuseumRoom from './MuseumRoom.jsx';
import Comfort from './Comfort.jsx';
import DkIcon from './DkIcon.jsx';
import PlateImage, { ImageCredit } from '../../components/PlateImage.jsx';
import { CALM_HIDDEN, formatPrice, layoutFor, readAloudText } from './engine.js';
import {
  Accessories, AskEcho, Benefits, Durability, Ecosystem, Geometry, Leader, Reviews,
  Scenarios, SizeGuide, Specs, Workshop
} from './modules.jsx';
import { SponsorRibbon, useSponsorTheme } from './Sponsor.jsx';
import './decathlon.css';

const MODULES = {
  benefits: Benefits, specs: Specs, geometry: Geometry, durability: Durability, sizeGuide: SizeGuide,
  scenarios: Scenarios, workshop: Workshop, ecosystem: Ecosystem, accessories: Accessories, reviews: Reviews
};

export { useDkPrefs } from './prefs.js';

// ---------------------------------------------------------------- Page
export default function ProductPage() {
  const { id } = useParams();
  useSponsorTheme();
  const { data: product, error, loading, reload } = useFetch(`/challenges/decathlon/products/${id}`);
  usePageTitle(product?.name);
  if (loading && !product) return <div className="page container"><Loading /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!product) return null;
  return <><SponsorRibbon /><ChameleonProduct product={product} /></>;
}

export function ChameleonProduct({ product }) {
  const { t, lang } = useDk();
  const [prefs, setPrefs] = useDkPrefs();
  const { profile, calm, dys } = prefs;
  const setProfile = (v) => setPrefs('profile', v);
  const [cart, setCart] = useState([]);
  const [size, setSize] = useState('');
  const [scenario, setScenario] = useState(product.scenarios?.[0]?.id);
  const [message, setMessage] = useState('');

  useEffect(() => { setSize(''); setScenario(product.scenarios?.[0]?.id); }, [product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const layout = useMemo(() => layoutFor(product, profile), [product, profile]);
  const sections = calm ? layout.sections.filter((s) => !CALM_HIDDEN.has(s)) : layout.sections;
  const twoCols = layout.dense && !calm;

  const announce = useCallback((m) => { setMessage(''); requestAnimationFrame(() => setMessage(m)); }, []);
  const toggleCart = useCallback((itemId, name) => {
    setCart((c) => {
      const has = c.includes(itemId);
      announce(t(has ? 'cart.removed' : 'cart.added', { name }));
      return has ? c.filter((x) => x !== itemId) : [...c, itemId];
    });
  }, [announce, t]);

  const ctx = { product, profile, setProfile, t, lang, cart, toggleCart, size, setSize, scenario, setScenario, announce };

  // Équipement technique (les vélos) : présentation « salle du musée » + choix du niveau en fenêtre.
  if (product.kind === 'technique') {
    const detail = sections.map((s) => {
      const M = MODULES[s];
      if (!M) return null;
      return (
        <section key={s} id={`dk-${s}`} className={`dk-section dk-section--${s}`} aria-labelledby={`dk-${s}-t`}>
          <h2 id={`dk-${s}-t`} className="dk-section__title">{t(`sec.${s}`)}</h2>
          <M {...ctx} />
        </section>
      );
    });
    return (
      <MuseumRoom ctx={ctx} prefs={prefs} setPrefs={setPrefs} message={message}
          detail={
            <div className="dk-layout">
              <div className="dk-main"><AskEcho {...ctx} />{detail}</div>
              <aside className="dk-side" aria-label={t('side.label')}><TechBuy ctx={ctx} /></aside>
            </div>
          } />
    );
  }

  const classes = ['dk', `dk--${layout.theme}`, `dk--${profile}`, calm && 'dk--calm', dys && 'dk--dys'].filter(Boolean).join(' ');
  const Buy = product.kind === 'essentiel' ? PackBuy : TechBuy;

  const body = sections.map((s) => {
    const M = MODULES[s];
    if (!M) return null;
    return (
      <section key={s} id={`dk-${s}`} className={`dk-section dk-section--${s}`} aria-labelledby={`dk-${s}-t`}>
        <h2 id={`dk-${s}-t`} className="dk-section__title">{t(`sec.${s}`)}</h2>
        <M {...ctx} />
      </section>
    );
  });

  return (
    <article className={classes} aria-labelledby="dk-title">
      <Head ctx={ctx} />
      <LevelBar prefs={prefs} setPrefs={setPrefs} t={t} />

      {twoCols ? (
        <div className="container dk-layout">
          <div className="dk-main">
            <AskEcho {...ctx} />
            {body}
          </div>
          <aside className="dk-side" aria-label={t('side.label')}>
            <Buy ctx={ctx} />
            {sections.length > 3 && (
              <nav className="dk-toc" aria-label={t('toc')}>
                <p className="dk-kicker">{t('toc')}</p>
                <ol role="list">{sections.map((s) => <li key={s}><a href={`#dk-${s}`}>{t(`sec.${s}`)}</a></li>)}</ol>
              </nav>
            )}
          </aside>
        </div>
      ) : (
        <div className="container--narrow dk-layout dk-layout--single">
          <Buy ctx={ctx} />
          {calm && <p className="dk-aside-note" role="status">{t('tools.calmOn')}</p>}
          {!calm && <AskEcho {...ctx} />}
          {body}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">{message}</p>
    </article>
  );
}

// ---------------------------------------------------------------- Bandeau de tête (comme une fiche du musée)
function Head({ ctx }) {
  const { product, profile, t } = ctx;
  const speech = useSpeech();
  return (
    <header className="dk-head">
      <div className="container dk-head__inner">
        <nav aria-label={t('crumbs')} className="crumbs dk-head__crumbs">
          <Link to="/vestiaire">{t('back')}</Link> <span aria-hidden="true">/</span> <span aria-current="page">{product.name}</span>
        </nav>
        <div className="dk-plate" role="img" aria-label={product.media.alt}>
          <PlateImage media={product.media} width={640} fallback={<DkIcon name={product.media.icon} size={product.kind === 'technique' ? 120 : 84} strokeWidth={1.1} />} />
          <span className="dk-plate__year" aria-hidden="true">{product.year}</span>
        </div>
        <div className="dk-head__text stack" style={{ '--stack': 'var(--sp-3)' }}>
          <div className="cluster" style={{ '--cluster': 'var(--sp-2)' }}>
            <span className={`badge badge--${product.era}`}>{t(`era.${product.era}`)}</span>
            <span className="dk-head__kind">{product.brand}</span>
            <span className="dk-head__kind">{product.category}</span>
          </div>
          <h1 id="dk-title" className="dk-head__title">{product.name}</h1>
          <p className="lead dk-head__lead">{product.pitch[profile]}</p>
          <div className="cluster">
            <a href="#dk-reviews" className="dk-head__rating">{t('rating.short', { avg: String(product.rating.avg).replace('.', ','), count: product.rating.count.toLocaleString('fr-FR') })}</a>
            {speech.supported && (
              <button type="button" className="btn btn--ghost btn--small dk-head__listen" aria-pressed={speech.speaking}
                onClick={() => (speech.speaking ? speech.stop() : speech.speak(readAloudText(product, profile, t)))}>
                <Icon name={speech.speaking ? 'pause' : 'volume'} size={18} /> {speech.speaking ? t('tools.stop') : t('tools.listen')}
              </button>
            )}
          </div>
        </div>
      </div>
      {product.media.image && <div className="container"><ImageCredit media={product.media} className="plate-credit dk-head__credit" /></div>}
      {product.note && (
        <div className="container">
          <p className={`dk-head__note ${product.era === 'futur' ? 'notice notice--future' : ''}`}>
            {product.era === 'futur' && <Icon name="spark" size={20} />} {product.note}
          </p>
        </div>
      )}
    </header>
  );
}

// ---------------------------------------------------------------- Niveau + confort de lecture
function LevelBar({ prefs, setPrefs, t }) {
  const name = useId();
  return (
    <div className="dk-level">
      <div className="container dk-level__inner">
        <fieldset className="dk-switch">
          <legend>{t('profile.legend')}</legend>
          <div className="dk-switch__opts">
            {['debutant', 'expert'].map((p) => (
              <label key={p}>
                <input type="radio" name={name} value={p} checked={prefs.profile === p} onChange={() => setPrefs('profile', p)} />
                <span>{t(`profile.${p}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="dk-level__help">{t(`profile.help.${prefs.profile}`)}</p>

        <Comfort prefs={prefs} setPrefs={setPrefs} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Achat : produit simple (cartel + tarif)
function PackBuy({ ctx }) {
  const { product, t, lang, toggleCart, cart, size, setSize } = ctx;
  const [pack, setPack] = useState(product.packs.find((p) => p.best)?.qty || 1);
  const [color, setColor] = useState(product.colors[0].id);
  const name = useId();
  const chosen = product.packs.find((p) => p.qty === pack);
  const itemId = `${product.id}-${pack}-${color}`;
  const inCart = cart.includes(itemId);

  return (
    <section className="dk-buy dk-buy--cartel" aria-labelledby={`${name}-t`}>
      <h2 id={`${name}-t`} className="sr-only">{t('buy.title')}</h2>
      <fieldset className="dk-tarif">
        <legend>{t('packs.legend')}</legend>
        {product.packs.map((p) => {
          const per = Math.round((p.price / p.qty) * 100) / 100;
          return (
            <label key={p.qty} className="dk-tarif__row">
              <input type="radio" name={`${name}-pack`} checked={pack === p.qty} onChange={() => setPack(p.qty)} />
              <Leader label={p.label} value={formatPrice(p.price, lang)}
                sub={[p.qty > 1 && t('price.perPair', { p: formatPrice(per, lang) }), p.best && t('packs.best')].filter(Boolean).join(' · ')} />
            </label>
          );
        })}
      </fieldset>
      <div className="dk-buy__choices">
        <fieldset className="dk-radios dk-radios--inline">
          <legend>{t('packs.color')}</legend>
          {product.colors.map((c) => (
            <label key={c.id}><input type="radio" name={`${name}-color`} checked={color === c.id} onChange={() => setColor(c.id)} /> <i className={`dk-swatch dk-swatch--${c.id}`} aria-hidden="true" />{c.label}</label>
          ))}
        </fieldset>
        <div className="dk-field">
          <label htmlFor={`${name}-size`}>{t('packs.size')}</label>
          <select id={`${name}-size`} value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">{t('packs.sizeNone')}</option>
            {product.sizes.options.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}
          </select>
          {!size && <a href="#dk-sizeGuide" className="dk-small">{t('packs.sizeHelp')}</a>}
        </div>
      </div>
      <button type="button" className="btn dk-buy__cta" aria-pressed={inCart} onClick={() => toggleCart(itemId, `${product.name}, ${chosen.label.toLowerCase()}`)}>
        {inCart ? t('cart.in') : t('cart.addPrice', { p: formatPrice(chosen.price, lang) })}
      </button>
      {inCart && <p className="dk-done">{t('cart.inNote')}</p>}
    </section>
  );
}

// ---------------------------------------------------------------- Achat : équipement technique (colonne latérale)
function TechBuy({ ctx }) {
  const { product, t, lang, toggleCart, cart, size, setSize } = ctx;
  const id = useId();
  const sizes = product.sizes.system === 'frame' ? product.sizes.options.map((o) => o.id) : null;
  const store = product.workshop?.stores?.[0];
  const inCart = cart.includes(product.id);
  const eco = product.ecosystem;

  return (
    <section className="dk-buy dk-buy--side facts" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="sr-only">{t('buy.title')}</h2>
      <p className="dk-buy__price">{formatPrice(product.price, lang)}</p>
      {sizes ? (
        <fieldset className="dk-sizebox">
          <legend>{t('geo.size')}</legend>
          <div className="dk-sizebox__opts">
            {sizes.map((s) => (
              <label key={s}><input type="radio" name={`${id}-size`} checked={size === s} onChange={() => setSize(s)} /><span>{s}</span></label>
            ))}
          </div>
          <a href="#dk-sizeGuide" className="dk-small">{t('packs.sizeHelpBike')}</a>
        </fieldset>
      ) : (
        <p className="dk-small">{t('size.uniqueLine', { min: product.sizes.minHeight, max: product.sizes.maxHeight })}</p>
      )}
      <dl className="dk-buy__facts">
        {store && <div><dt>{t('work.store')}</dt><dd>{store.name}</dd></div>}
        {eco.secondLife?.available && <div><dt>{t('eco.second')}</dt><dd>{t('eco.secondFrom', { p: formatPrice(eco.secondLife.price, lang) })}</dd></div>}
        {eco.rental && <div><dt>{t('eco.rent')}</dt><dd>{t('eco.rentLine', { d: formatPrice(eco.rental.perDay, lang) })}</dd></div>}
      </dl>
      {sizes && !size && <p className="dk-small dk-muted" id={`${id}-need`}>{t('buy.pickSize')}</p>}
      <button type="button" className="btn dk-buy__cta" disabled={Boolean(sizes) && !size} aria-pressed={inCart}
        aria-describedby={sizes && !size ? `${id}-need` : undefined}
        onClick={() => toggleCart(product.id, `${product.name}${size ? ` (${size})` : ''}`)}>
        {inCart ? t('cart.in') : t('cart.add')}
      </button>
      {inCart && <p className="dk-done">{t('cart.inNote')}</p>}
    </section>
  );
}
