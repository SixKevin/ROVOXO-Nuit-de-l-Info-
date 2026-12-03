// Point d'entrée du défi Decathlon (INTEGRATION.md §5.4).
import { Link } from 'react-router-dom';
import ShopPage from './ShopPage.jsx';
import ProductPage from './ProductPage.jsx';
import { useDk } from './i18n.js';
import { LOGO } from './Sponsor.jsx';
import DkIcon from './DkIcon.jsx';
import './decathlon.css';

/** Encart sur l'accueil du musée (même gabarit que les blocs de l'accueil). */
function HomeTeaser() {
  const { t } = useDk();
  return (
    <section className="section">
      <div className="container">
        <div className="memory-block dk-teaser">
          <div className="stack" style={{ '--stack': 'var(--sp-3)' }}>
            <p className="kicker">{t('shop.kicker')}</p>
            <h2>{t('teaser.title')}</h2>
            <p>{t('teaser.text')}</p>
            <Link to="/vestiaire" className="btn">{t('teaser.cta')}</Link>
          </div>
          <div className="dk-teaser__plates" aria-hidden="true">
            <span className="dk-teaser__plate"><DkIcon name="sock" size={40} strokeWidth={1.3} /></span>
            <span className="dk-teaser__plate"><DkIcon name="bike" size={44} strokeWidth={1.3} /></span>
            <span className="dk-teaser__plate dk-teaser__plate--futur"><DkIcon name="bike" size={44} strokeWidth={1.3} /></span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pont depuis une pièce du musée : le Repair Café mène au vélo réparable de 2046. */
const LINKS = { 'repair-cafe': 'velo-orbit-2046' };
function ExhibitLink({ exhibit }) {
  const { t } = useDk();
  const target = LINKS[exhibit?.id];
  if (!target) return null;
  return (
    <p className="dk-exhibit-link">
      <Link to={`/vestiaire/${target}`}>{t('link.repair')}</Link>
    </p>
  );
}

// Le menu du musée affiche `label` tel quel : un composant permet de suivre le changement de langue.
// Dans le menu : le logo Decathlon à la place du mot « Vestiaire » (nom accessible conservé).
function NavLabel() {
  const { t } = useDk();
  return (
    <span className="dk-navlogo">
      {LOGO
        ? <img src={LOGO} alt="" className="dk-navlogo__img" />
        : <span className="dk-navlogo__text" aria-hidden="true">Decathlon</span>}
      <span className="sr-only">{t('nav.a11y')}</span>
    </span>
  );
}

export default {
  name: 'decathlon',
  routes: [
    { path: '/vestiaire', element: <ShopPage /> },
    { path: '/vestiaire/:id', element: <ProductPage /> }
  ],
  nav: [{ to: '/vestiaire', label: <NavLabel /> }],
  slots: { 'home.after': HomeTeaser, 'exhibit.after': ExhibitLink }
};
