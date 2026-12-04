// Habillage « salle sponsorisée » : tant qu'on est dans le Vestiaire, tout le site
// (en-tête compris) prend les couleurs de Decathlon. On rend la main en sortant.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDk } from './i18n.js';

// Logo officiel : déposez-le dans assets/ (nom contenant « decathlon » ou « logo », en svg/png/webp/jpg).
// S'il n'y est pas, le nom s'affiche en texte : aucune erreur de build.
const found = import.meta.glob('./assets/*{decathlon,Decathlon,DECATHLON,logo,Logo}*.{svg,png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });
export const LOGO = Object.values(found)[0] || null;

// Passage en douceur : pendant ~1 s, les couleurs glissent d'une charte à l'autre
// (classe dk-theme-shift). Instantané si les animations sont réduites.
let shiftTimer;
function shift(root, apply) {
  root.classList.add('dk-theme-shift');
  // deux images d'écart : la transition est en place avant que les couleurs changent
  requestAnimationFrame(() => requestAnimationFrame(() => {
    apply();
    clearTimeout(shiftTimer);
    shiftTimer = setTimeout(() => root.classList.remove('dk-theme-shift'), 1100);
  }));
}

export function useSponsorTheme() {
  useEffect(() => {
    const root = document.documentElement;
    shift(root, () => root.setAttribute('data-sponsor', 'decathlon'));
    return () => shift(root, () => {
      // entre deux pages du Vestiaire, la page suivante remet l'attribut aussitôt : pas de clignotement
      if (!document.querySelector('[data-dk-sponsored]')) root.removeAttribute('data-sponsor');
    });
  }, []);
}

export function SponsorRibbon() {
  const { t } = useDk();
  return (
    <div className="dk-sponsor" data-dk-sponsored="" role="note" aria-label={t('sponsor.label')}>
      <div className="container dk-sponsor__inner">
        <p className="dk-sponsor__by">
          <span>{t('sponsor.by')}</span>
          {LOGO
            ? <img src={LOGO} alt="Decathlon" className="dk-sponsor__logo" />
            : <strong className="dk-sponsor__name">Decathlon</strong>}
        </p>
        <p className="dk-sponsor__text">{t('sponsor.text')}</p>
        <Link to="/salles" className="dk-sponsor__exit">{t('sponsor.exit')}</Link>
      </div>
    </div>
  );
}
