// Coque du site : lien d'évitement, en-tête, contenu, pied de page, guide.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import MemoryGauge from './MemoryGauge.jsx';
import Slot from './Slot.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { GuidePanel } from './Guide.jsx';
import EasterEggs from './EasterEggs.jsx';
import { challengeNav } from '../lib/extensions.js';

const NAV = [
  { to: '/salles', label: 'Les salles' },
  { to: '/visites', label: 'Visites guidées' },
  { to: '/frise', label: 'La frise' },
  { to: '/recherche', label: 'Rechercher' }
];

export default function Layout() {
  const location = useLocation();
  const mainRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const first = useRef(true);

  // Changement de page : fermer le menu, remonter en haut, placer le focus sur le contenu
  useEffect(() => {
    setMenuOpen(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#main">Aller au contenu</a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="30" height="30"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 6a10 10 0 0 0 0 20" fill="currentColor" /><circle cx="16" cy="16" r="3" fill="var(--c-memory)" /></svg>
            </span>
            <span className="brand__text">
              <span className="brand__name">Musée des Souvenirs du Futur</span>
              <span className="brand__sub">2006–2046</span>
            </span>
            <span className="sr-only">, retour à l'accueil</span>
          </Link>

          <button className="icon-btn nav-toggle" aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}>
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>

          <nav id="site-nav" className={`site-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navigation principale">
            <ul role="list">
              {[...NAV, ...challengeNav].map((n) => (
                <li key={n.to}><NavLink to={n.to}>{n.label}</NavLink></li>
              ))}
              <li>
                <NavLink to="/accessibilite" className="site-nav__a11y" aria-label="Réglages d'accessibilité">
                  <Icon name="settings" size={20} /> <span className="site-nav__a11y-label">Accessibilité</span>
                </NavLink>
              </li>
            </ul>
          </nav>
          <Slot name="header.after" />
        </div>
        <div className="site-header__gauge"><div className="container"><MemoryGauge compact /></div></div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="stack">
            <p className="site-footer__title">Musée des Souvenirs du Futur</p>
            <p>Un musée ouvert à toutes et tous, imaginé pendant la Nuit de l'Info 2026, 20e édition.</p>
            <p className="site-footer__note">Les pièces marquées « Souvenir du futur » sont imaginées. Les pièces « Réel » sont sourcées.</p>
          </div>
          <ul role="list" className="site-footer__links">
            <li><Link to="/a-propos">À propos et crédits</Link></li>
            <li><Link to="/accessibilite">Accessibilité</Link></li>
            <li><Link to="/construire">Construire 2046</Link></li>
          </ul>
        </div>
      </footer>

      <GuidePanel />
      <EasterEggs />
    </div>
  );
}

/** Titre de page (onglet) cohérent. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Musée des Souvenirs du Futur` : 'Musée des Souvenirs du Futur';
  }, [title]);
}
