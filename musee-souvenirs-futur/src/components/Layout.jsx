// Coque du site : lien d'évitement, en-tête, contenu, pied de page, guide.
import { isValidElement, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import MemoryGauge from './MemoryGauge.jsx';
import Slot from './Slot.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { GuidePanel } from './Guide.jsx';
import EasterEggs from './EasterEggs.jsx';
import { challengeNav } from '../lib/extensions.js';
import { useI18n } from '../i18n/index.jsx';
import LangSwitch from './LangSwitch.jsx';

const NAV = [
  { to: '/salles', key: 'nav.halls' },
  { to: '/visites', key: 'nav.tours' },
  { to: '/frise', key: 'nav.timeline' },
  { to: '/recherche', key: 'nav.search' }
];

export default function Layout() {
  const { t, lang } = useI18n();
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
      <a className="skip-link" href="#main">{t('skip')}</a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="30" height="30"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 6a10 10 0 0 0 0 20" fill="currentColor" /><circle cx="16" cy="16" r="3" fill="var(--c-memory)" /></svg>
            </span>
            <span className="brand__text">
              <span className="brand__name">{t('brand.name')}</span>
              <span className="brand__sub">2006–2046</span>
            </span>
            <span className="sr-only">{t('brand.home')}</span>
          </Link>

          <button className="icon-btn nav-toggle" aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? t('nav.close') : t('nav.open')}>
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>

          <nav id="site-nav" className={`site-nav ${menuOpen ? 'is-open' : ''}`} aria-label={t('nav.label')}>
            <ul role="list">
              {[...NAV.map((n) => ({ ...n, label: t(n.key) })), ...challengeNav.map((n) => ({ ...n, label: isValidElement(n.label) || typeof n.label !== 'object' ? n.label : n.label[lang] || n.label.fr }))].map((n) => (
                <li key={n.to}><NavLink to={n.to}>{n.label}</NavLink></li>
              ))}
              <li>
                <NavLink to="/accessibilite" className="site-nav__a11y" aria-label={t('nav.a11yLabel')}>
                  <Icon name="settings" size={20} /> <span className="site-nav__a11y-label">{t('nav.a11y')}</span>
                </NavLink>
              </li>
              <li><LangSwitch /></li>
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
            <p className="site-footer__title">{t('brand.name')}</p>
            <p>{t('footer.text')}</p>
            <p className="site-footer__note">{t('footer.note')}</p>
          </div>
          <ul role="list" className="site-footer__links">
            <li><Link to="/a-propos">{t('footer.about')}</Link></li>
            <li><Link to="/accessibilite">{t('nav.a11y')}</Link></li>
            <li><Link to="/construire">{t('footer.build')}</Link></li>
            <li><Link to="/mentions-legales">{t('footer.legal')}</Link></li>
            <li><Link to="/confidentialite">{t('footer.privacy')}</Link></li>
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
  const { t } = useI18n();
  const suffix = t('title.suffix');
  useEffect(() => {
    document.title = title ? `${title} · ${suffix}` : suffix;
  }, [title, suffix]);
}
