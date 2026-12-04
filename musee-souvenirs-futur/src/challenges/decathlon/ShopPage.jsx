// Le Vestiaire du futur : une vitrine de trois objets, présentés comme les pièces du musée.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageTitle } from '../../components/Layout.jsx';
import { Loading, ErrorState } from '../../components/States.jsx';
import { useDk } from './i18n.js';
import DkIcon from './DkIcon.jsx';
import PlateImage from '../../components/PlateImage.jsx';
import { formatPrice } from './engine.js';
import LevelDialog from './LevelDialog.jsx';
import { useDkPrefs } from './prefs.js';
import { SponsorRibbon, useSponsorTheme } from './Sponsor.jsx';
import './decathlon.css';

export default function ShopPage() {
  const { t, lang } = useDk();
  useSponsorTheme();
  usePageTitle(t('shop.title'));
  const { data, error, loading, reload } = useFetch('/challenges/decathlon/products');
  const [prefs, setPrefs] = useDkPrefs();
  const [pending, setPending] = useState(null); // vélo dont on ouvre la salle
  const navigate = useNavigate();

  return (
    <>
    <SponsorRibbon />
    <div className="page container">
      <header className="page__head stack">
        <p className="kicker">{t('shop.kicker')}</p>
        <h1>{t('shop.title')}</h1>
        <p className="lead measure">{t('shop.lead')}</p>
      </header>
      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <ul role="list" className="grid-cards">
          {data.map((p) => (
            <li key={p.id}>
              <article className={`ecard ecard--${p.era} dk-ecard dk-ecard--${p.theme}`}>
                <div className="ecard__plate" aria-hidden="true">
                  <PlateImage media={p.media} width={480} fallback={<DkIcon name={p.media.icon} size={52} strokeWidth={1.3} />} />
                  <span className="ecard__year">{p.year}</span>
                </div>
                <div className="ecard__body">
                  <div className="ecard__meta">
                    <span className={`badge badge--${p.era}`}>{t(`era.${p.era}`)}</span>
                    <span className="ecard__kind">{t(`shop.kind.${p.kind}`)}</span>
                  </div>
                  <h2 className="ecard__title">
                    <Link to={`/vestiaire/${p.id}`} className="ecard__link"
                      aria-haspopup={p.kind === 'technique' ? 'dialog' : undefined}
                      onClick={(e) => { if (p.kind === 'technique') { e.preventDefault(); setPending(p); } }}>{p.name}</Link>
                  </h2>
                  <p className="ecard__summary">{p.tagline}</p>
                  <p className="dk-ecard__foot">
                    <span>{formatPrice(p.price, lang)}</span>
                    <span className="dk-muted">{String(p.rating.avg).replace('.', ',')}/5</span>
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
      <LevelDialog open={Boolean(pending)} productName={pending?.displayName || pending?.name} current={prefs.profile}
        onChoose={(lvl) => { setPrefs('profile', lvl); const id = pending.id; setPending(null); navigate(`/vestiaire/${id}`); }}
        onClose={() => setPending(null)} />
      <p className="dk-shop-note">{t('shop.note')}</p>
    </div>
    </>
  );
}
