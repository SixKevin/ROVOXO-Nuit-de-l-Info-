// Modules de la fiche. Chaque module reçoit le même contexte (ctx) :
// { product, profile, setProfile, t, lang, cart, toggleCart, size, setSize, scenario, setScenario, announce }
// Vocabulaire visuel du musée : filets, cartels, chiffres en Caslon, peu d'icônes.
import { useEffect, useId, useMemo, useState } from 'react';
import { api } from '../../api/client.js';
import Icon from '../../components/Icon.jsx';
import {
  adviseSize, formatPrice, rankAccessories, reviewStats, sortReviews,
  visibleGeometry, visibleSpecs, workshopSlots
} from './engine.js';

const MORPHO_KEY = 'dk.morpho';
const loadMorpho = () => { try { return JSON.parse(localStorage.getItem(MORPHO_KEY) || '{}'); } catch { return {}; } };
const num = (v) => String(v).replace('.', ',');

/** Ligne de tarif façon catalogue : libellé ……… prix */
export function Leader({ label, value, sub }) {
  return (
    <span className="dk-leader">
      <span className="dk-leader__label">{label}</span>
      <span className="dk-leader__dots" aria-hidden="true" />
      <span className="dk-leader__value">{value}</span>
      {sub && <span className="dk-leader__sub">{sub}</span>}
    </span>
  );
}

// ------------------------------------------------------------------ En bref
export function Benefits({ product }) {
  return (
    <ol className="dk-reasons">
      {product.benefits.map((b) => (
        <li key={b.title}>
          <span><strong>{b.title}.</strong> {b.plain}</span>
        </li>
      ))}
    </ol>
  );
}

// ------------------------------------------------------------------ Fiche technique
export function Specs({ product, profile, setProfile, t }) {
  const { groups, shown, total } = visibleSpecs(product, profile);
  const expert = profile === 'expert';
  return (
    <div className="stack">
      <div className={`dk-specs ${expert ? 'dk-specs--expert' : ''}`}>
        {groups.map(([group, list]) => (
          <section key={group} className="dk-specs__group" aria-label={group}>
            <h3 className="dk-kicker">{group}</h3>
            <dl className="details">
              {list.map((s) => (
                <div key={s.label} className="details__row">
                  <dt>{s.label}</dt>
                  {expert ? (
                    <dd className="dk-figure">{s.value}</dd>
                  ) : (
                    <dd>{s.plain || s.value}{s.plain && <span className="dk-specs__raw">{s.value}</span>}</dd>
                  )}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      {!expert && total > shown && (
        <p className="dk-aside-note">
          {t('specs.more', { n: total - shown })}{' '}
          <button type="button" className="dk-textbtn" onClick={() => setProfile('expert')}>{t('specs.showAll')}</button>
        </p>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Mesures du cadre
export function Geometry({ product, profile, t, size }) {
  const g = product.geometry;
  const rows = visibleGeometry(product, profile);
  const [col, setCol] = useState(Math.max(0, g.sizes.indexOf(size)));
  useEffect(() => { if (g.sizes.includes(size)) setCol(g.sizes.indexOf(size)); }, [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = useId();
  const val = (key) => g.rows.find((r) => r.key === key)?.values[col];
  const stack = val('stack');
  const reach = val('reach');

  return (
    <div className="stack">
      {g.adaptive && <p className="dk-aside-note">{t('geo.adaptive')}</p>}
      <fieldset className="dk-radios dk-radios--inline">
        <legend>{g.adaptive ? t('geo.mode') : t('geo.size')}</legend>
        {g.sizes.map((s, i) => (
          <label key={s}><input type="radio" name={name} checked={col === i} onChange={() => setCol(i)} /> {s}</label>
        ))}
      </fieldset>
      <div className="dk-geo">
        <figure className="dk-geo__fig">
          <GeoDiagram stack={stack} reach={reach} label={t('geo.diagram', { stack, reach })} />
          <figcaption>{t('geo.caption', { s: g.sizes[col] })}</figcaption>
        </figure>
        <div className="dk-table-wrap" tabIndex={0} role="region" aria-label={t('geo.table')}>
          <table className="dk-table">
            <caption className="sr-only">{t('geo.table')}</caption>
            <thead>
              <tr><th scope="col"><span className="sr-only">{t('geo.measure')}</span></th>{g.sizes.map((s, i) => <th scope="col" key={s} className={i === col ? 'is-col' : ''}>{s}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}{profile !== 'expert' && r.plain && <span className="dk-table__plain">{r.plain}</span>}</th>
                  {r.values.map((v, i) => <td key={i} className={i === col ? 'is-col' : ''}>{num(v)}<small> {r.unit}</small></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {profile !== 'expert' && <p className="dk-aside-note">{t('geo.beginnerHint')}</p>}
    </div>
  );
}

function GeoDiagram({ stack = 570, reach = 390, label }) {
  // Dessin au trait, comme une planche : boîtier en bas, tête de fourche en haut à droite.
  const k = 0.32;
  const bb = { x: 130, y: 240 };
  const head = { x: bb.x + reach * k, y: bb.y - stack * k };
  const seat = { x: bb.x - 34, y: bb.y - 165 };
  return (
    <svg className="dk-geo__svg" viewBox="0 0 340 290" role="img" aria-label={label}>
      <circle cx={bb.x - 92} cy={bb.y} r="50" className="dk-geo__wheel" />
      <circle cx={head.x + 66} cy={bb.y} r="50" className="dk-geo__wheel" />
      <path d={`M${bb.x - 92} ${bb.y} L${bb.x} ${bb.y} L${seat.x} ${seat.y} Z M${seat.x} ${seat.y} L${head.x} ${head.y} L${bb.x} ${bb.y} M${head.x} ${head.y} L${head.x + 66} ${bb.y}`} className="dk-geo__frame" />
      <line x1={head.x + 14} y1={head.y} x2={head.x + 14} y2={bb.y} className="dk-geo__dim" />
      <line x1={bb.x} y1={head.y - 14} x2={head.x} y2={head.y - 14} className="dk-geo__dim" />
      <text x={head.x + 20} y={(head.y + bb.y) / 2} className="dk-geo__label">stack {stack}</text>
      <text x={bb.x} y={head.y - 20} className="dk-geo__label">reach {reach}</text>
    </svg>
  );
}

// ------------------------------------------------------------------ Mise à l'épreuve
export function Durability({ product, profile }) {
  return (
    <dl className="details">
      {product.durability.map((d) => (
        <div key={d.label} className="details__row">
          <dt>{d.label}</dt>
          <dd><span className="dk-figure">{d.value}</span>{profile !== 'expert' && <span className="dk-specs__raw">{d.plain}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

// ------------------------------------------------------------------ Votre taille
export function SizeGuide({ product, profile, t, setSize, size }) {
  const sys = product.sizes.system;
  const [m, setM] = useState(loadMorpho);
  const id = useId();
  useEffect(() => { try { localStorage.setItem(MORPHO_KEY, JSON.stringify(m)); } catch { /* rien */ } }, [m]);
  const res = useMemo(() => adviseSize(product, m, profile, t), [product, m, profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const field = (key, label, min, max, help) => (
    <div className="dk-field">
      <label htmlFor={`${id}-${key}`}>{label}</label>
      <input id={`${id}-${key}`} type="number" inputMode="numeric" min={min} max={max} value={m[key] ?? ''}
        aria-describedby={help ? `${id}-${key}-h` : undefined}
        onChange={(e) => setM((o) => ({ ...o, [key]: e.target.value }))} />
      {help && <small id={`${id}-${key}-h`}>{help}</small>}
    </div>
  );

  return (
    <div className="dk-size">
      <form className="dk-size__form" onSubmit={(e) => e.preventDefault()}>
        <p className="dk-size__intro">{t(sys === 'shoe' ? 'size.introShoe' : 'size.introBody')}</p>
        {sys === 'shoe' ? field('shoe', t('size.shoe'), 30, 52) : (
          <>
            {field('height', t('size.height'), 120, 220)}
            {field('inseam', t('size.inseam'), 50, 110, t('size.inseamHelp'))}
          </>
        )}
      </form>
      <div className="dk-size__result" aria-live="polite">
        {!res && <p className="dk-size__empty">{t('size.empty')}</p>}
        {res && !res.size && <p>{res.why[0]}</p>}
        {res?.size && (
          <>
            <p className="dk-kicker">{t(res.confidence === 'sure' ? 'size.result' : 'size.resultBetween')}</p>
            <p className="dk-size__value">{res.size}{res.alt && <span> {t('size.or')} {res.alt}</span>}</p>
            {res.why.map((w) => <p key={w} className="dk-size__why">{w}</p>)}
            {res.settings && (
              <p className="dk-size__why">{t('size.saddle', { v: res.settings.saddle })} {t('size.stack', { v: (res.settings.stackOffset > 0 ? '+' : '') + res.settings.stackOffset })}</p>
            )}
            {sys !== 'adaptive' && (
              size === res.size
                ? <p className="dk-done">{t('size.kept', { s: res.size })}</p>
                : <button type="button" className="btn btn--ghost btn--small" onClick={() => setSize(res.size)}>{t('size.pick', { s: res.size })}</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Sur le terrain
export function Scenarios({ product, profile, t, scenario, setScenario }) {
  const name = useId();
  const current = product.scenarios.find((s) => s.id === scenario) || product.scenarios[0];
  const terrain = product.ecosystem.terrain;
  return (
    <div className="dk-scen">
      <fieldset className="dk-radios">
        <legend>{t('scen.pick')}</legend>
        {product.scenarios.map((s) => (
          <label key={s.id}><input type="radio" name={name} checked={current.id === s.id} onChange={() => setScenario(s.id)} /> {s.label}</label>
        ))}
      </fieldset>
      <blockquote className="dk-scen__verdict" aria-live="polite">
        <p className="dk-scen__fit">{t('scen.fit', { fit: current.fit })}</p>
        <div className="dk-rule-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={current.fit} aria-label={t('scen.fit', { fit: current.fit })}>
          <span style={{ width: `${current.fit}%` }} />
        </div>
        <p>{current.note[profile]}</p>
      </blockquote>
      <div className="dk-terrain">
        <p className="dk-kicker">{t('terrain')}</p>
        <div className="dk-terrain__bar" aria-hidden="true">
          {terrain.map((x, i) => <span key={x.label} className={`dk-terrain__seg dk-terrain__seg--${i}`} style={{ flexBasis: `${x.pct}%` }} />)}
        </div>
        <p className="dk-terrain__legend">
          {terrain.map((x, i) => <span key={x.label}><i className={`dk-terrain__key dk-terrain__seg--${i}`} aria-hidden="true" />{x.label} <span className="dk-figure">{x.pct} %</span></span>)}
        </p>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Entretien et réparation
export function Workshop({ product, t, lang, announce }) {
  const w = product.workshop;
  const [storeId, setStoreId] = useState(w.stores[0].id);
  const [booked, setBooked] = useState(null);
  const id = useId();
  const store = w.stores.find((s) => s.id === storeId);
  const slots = workshopSlots(store);
  const fmt = (d) => d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="dk-work">
      <p>{t('work.parts', { y: w.partsYears })}</p>
      <div className="dk-work__grid">
        <div className="stack" style={{ '--stack': 'var(--sp-3)' }}>
          <div className="dk-field">
            <label htmlFor={`${id}-store`}>{t('work.store')}</label>
            <select id={`${id}-store`} value={storeId} onChange={(e) => { setStoreId(e.target.value); setBooked(null); }}>
              {w.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <p className="dk-kicker">{t('work.slots')}</p>
          <ul role="list" className="cluster">
            {slots.map((s) => {
              const key = s.date.toDateString() + s.hour;
              const label = `${fmt(s.date)}, ${s.hour}`;
              return (
                <li key={key}>
                  <button type="button" className={`btn btn--small ${booked === key ? '' : 'btn--ghost'}`} aria-pressed={booked === key}
                    onClick={() => { setBooked(key); announce(t('work.booked', { date: fmt(s.date), hour: s.hour })); }}>
                    <span className="dk-cap">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {booked && <p className="dk-done" role="status">{t('work.bookedShort')}</p>}
        </div>
        <div>
          <p className="dk-kicker">{t('work.services')}</p>
          <ul role="list" className="dk-pricelist">
            {w.services.map((s) => (
              <li key={s.label}><Leader label={s.label} value={s.price ? formatPrice(s.price, lang) : t('work.free')} sub={s.duration} /></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Après vous
export function Ecosystem({ product, t, lang }) {
  const e = product.ecosystem;
  const r = e.repairIndex;
  return (
    <div className="dk-eco">
      <section className="dk-eco__col" aria-labelledby="dk-eco-r">
        <h3 id="dk-eco-r" className="dk-kicker">{t('eco.repair')}</h3>
        <p className="dk-eco__big"><span>{num(r.score)}</span><small>/10</small></p>
        <ul role="list" className="dk-pricelist dk-pricelist--tight">
          {r.criteria.map((c) => <li key={c.label}><Leader label={c.label} value={`${num(c.score)}/10`} /></li>)}
        </ul>
      </section>
      <section className="dk-eco__col" aria-labelledby="dk-eco-s">
        <h3 id="dk-eco-s" className="dk-kicker">{t('eco.second')}</h3>
        {e.secondLife.available ? (
          <>
            <p className="dk-eco__big"><span>{formatPrice(e.secondLife.price, lang)}</span></p>
            <p className="dk-muted">{e.secondLife.condition}.</p>
            <p>{t('eco.buyback', { p: formatPrice(e.secondLife.buyback, lang) })}</p>
          </>
        ) : null}
        <p className="dk-muted">{e.secondLife.note}</p>
      </section>
      {e.rental && (
        <section className="dk-eco__col" aria-labelledby="dk-eco-l">
          <h3 id="dk-eco-l" className="dk-kicker">{t('eco.rent')}</h3>
          <p className="dk-eco__big"><span>{formatPrice(e.rental.perDay, lang)}</span><small> {t('eco.perDay')}</small></p>
          <p className="dk-muted">{t('eco.perWeek', { w: formatPrice(e.rental.perWeek, lang) })}</p>
          <p>{e.rental.note}</p>
        </section>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ À emporter aussi
export function Accessories({ product, profile, t, lang, cart, toggleCart, scenario }) {
  const list = rankAccessories(product, { profile, scenario, cart: [] });
  return (
    <div className="stack">
      <ul role="list" className="dk-acc">
        {list.map((a) => {
          const inCart = cart.includes(a.id);
          return (
            <li key={a.id} className="dk-acc__item">
              <div className="dk-acc__text">
                <Leader label={a.name} value={a.price ? formatPrice(a.price, lang) : t('work.free')} />
                <p className="dk-muted">{a.why}</p>
              </div>
              <button type="button" className={`btn btn--small ${inCart ? '' : 'btn--ghost'}`} aria-pressed={inCart}
                aria-label={inCart ? `${a.name} : ${t('acc.inCart')}` : t('acc.add', { name: a.name })} onClick={() => toggleCart(a.id, a.name)}>
                {inCart ? t('acc.inCart') : t('acc.addShort')}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="dk-aside-note">{t('acc.hint')}</p>
    </div>
  );
}

// ------------------------------------------------------------------ Ce qu'en disent ceux qui l'ont
const TAGS = { facilite: 'facilité', durabilite: 'durabilité', sechage: 'séchage', stabilite: 'stabilité', geometrie: 'géométrie', reparabilite: 'réparabilité', 'vie-privee': 'vie privée', 'ecosysteme-ferme': 'écosystème fermé', pedales: 'pédales', boitier: 'boîtier', fiabilite: 'fiabilité', ampoules: 'pas d\'ampoules' };
const tagLabel = (k) => TAGS[k] || k.replace(/-/g, ' ');

export function Reviews({ product, profile, t, lang }) {
  const [sort, setSort] = useState(profile === 'debutant' ? 'like' : 'useful');
  const [tag, setTag] = useState(null);
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const id = useId();
  const stats = useMemo(() => reviewStats(product.reviews), [product]);
  const list = sortReviews(product.reviews, { sort, profile, tag });
  useEffect(() => setAi(null), [profile, lang]);
  const locale = lang === 'en' ? 'en-GB' : 'fr-FR';

  async function summarize() {
    setAiLoading(true);
    try {
      const { result, fallback } = await api.task('decathlon.avis', { productId: product.id, profile }, { silent: true });
      setAi(result ? { ...result, fallback } : null);
    } catch {
      setAi(null);
    } finally {
      setAiLoading(false);
    }
  }

  const tagBtn = ([k, n]) => (
    <li key={k}>
      <button type="button" className="dk-textbtn" aria-pressed={tag === k} onClick={() => setTag(tag === k ? null : k)}>
        {tagLabel(k)} <span className="dk-muted">({n})</span>
      </button>
    </li>
  );

  return (
    <div className="dk-rev">
      <div className="dk-rev__head">
        <p className="dk-rev__score"><span className="dk-figure">{num(product.rating.avg)}</span><small>/5</small></p>
        <p className="dk-muted">{t('rev.based', { count: product.rating.count.toLocaleString(locale) })}</p>
        <div className="dk-rev__themes">
          <p><span className="dk-kicker">{t('rev.pros')}</span></p>
          <ul role="list" className="dk-inline-list">{stats.pros.slice(0, 4).map(tagBtn)}</ul>
          {stats.cons.length > 0 && <>
            <p><span className="dk-kicker">{t('rev.cons')}</span></p>
            <ul role="list" className="dk-inline-list">{stats.cons.slice(0, 3).map(tagBtn)}</ul>
          </>}
        </div>
      </div>

      <div className="dk-echo dk-echo--small">
        <p>{t('rev.echoIntro')}</p>
        <button type="button" className="btn btn--ghost btn--small" onClick={summarize} disabled={aiLoading}>
          <Icon name="chat" size={18} /> {aiLoading ? t('rev.aiLoading') : t('rev.ai')}
        </button>
        <div aria-live="polite">
          {ai && (
            <div className="dk-echo__answer">
              <p>{ai.verdict}</p>
              {ai.pros.length > 0 && <p><em>{t('rev.liked')}</em> {ai.pros.join(' ; ')}.</p>}
              {ai.cons.length > 0 && <p><em>{t('rev.disliked')}</em> {ai.cons.join(' ; ')}.</p>}
              {ai.forWho && <p><em>{t('rev.forWho')}</em> {ai.forWho}</p>}
              {ai.fallback && <p className="dk-muted dk-small">{t('ai.fallback')}</p>}
            </div>
          )}
        </div>
      </div>

      <div className="dk-rev__controls">
        <div className="dk-field dk-field--inline">
          <label htmlFor={`${id}-sort`}>{t('rev.sort')}</label>
          <select id={`${id}-sort`} value={sort} onChange={(e) => setSort(e.target.value)}>
            {['like', 'useful', 'recent', 'low'].map((k) => <option key={k} value={k}>{t(`rev.${k}`)}</option>)}
          </select>
        </div>
        <p className="dk-muted" aria-live="polite">
          {t('rev.count', { n: list.length })}
          {sort === 'like' && <> · <span className="dk-dot" aria-hidden="true" /> {t('rev.likeKey')}</>}
          {tag && <> · {t('rev.about', { tag: tagLabel(tag) })} · <button type="button" className="dk-textbtn" onClick={() => setTag(null)}>{t('rev.all')}</button></>}
        </p>
      </div>

      <ol role="list" className="dk-guestbook">
        {list.map((r) => (
          <li key={r.id} className={r.profile === profile ? 'is-like' : ''}>
            <article>
              <h3>{r.title}</h3>
              <blockquote><p>{r.text}</p></blockquote>
              <p className="dk-guestbook__sign">
                — {r.author}, {t(`profile.${r.profile}`).toLowerCase()}, <time dateTime={r.date}>{new Date(r.date).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</time>
                <span className="dk-guestbook__note"> · {t('rev.note', { n: r.rating })}</span>
              </p>
              <p className="dk-muted dk-small">{t('rev.helpful', { n: r.helpful })}</p>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ------------------------------------------------------------------ Écho adapte la fiche (IA)
export function AskEcho({ product, profile, t }) {
  const [practice, setPractice] = useState('');
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const id = useId();
  useEffect(() => setRes(null), [profile, product.id]);

  async function run(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { result, fallback } = await api.task('decathlon.adapter', { productId: product.id, profile, practice }, { silent: true });
      setRes(result ? { ...result, fallback } : null);
    } catch {
      setRes(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="dk-echo" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="dk-echo__title">{t('ai.title')}</h2>
      <p className="dk-muted">{t('ai.intro')}</p>
      <form onSubmit={run} className="dk-echo__form">
        <label htmlFor={`${id}-p`} className="sr-only">{t('ai.practice')}</label>
        <input id={`${id}-p`} type="text" value={practice} maxLength={200} placeholder={t('ai.placeholder')} onChange={(e) => setPractice(e.target.value)} />
        <button type="submit" className="btn" disabled={loading}><Icon name="chat" size={18} /> {loading ? t('ai.loading') : t('ai.go')}</button>
      </form>
      <div aria-live="polite">
        {res && (
          <div className="dk-echo__answer">
            {res.headline && <p className="dk-echo__head">{res.headline}</p>}
            <p>{res.pitch}</p>
            {res.keyPoints.length > 0 && <ul>{res.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>}
            {res.watchOut && <p><em>{t('ai.watch')}</em> {res.watchOut}</p>}
            {res.fallback && <p className="dk-muted dk-small">{t('ai.fallback')}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
