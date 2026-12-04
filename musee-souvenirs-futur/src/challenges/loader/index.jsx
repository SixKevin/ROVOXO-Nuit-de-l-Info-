// Défi « Litha Coffee Loading » (Nolan) — branchement du paquet npm sur le musée.
// Le composant vit dans son propre paquet : @rovoxo/litha-coffee-loader.
import { registerLoader } from '../../loader/bridge.js';
import { getApiLang } from '../../api/client.js';
import { getLoader, loadPrefs, showBar, hideBar } from './machine.js';
import CoffeePage from './CoffeePage.jsx';

const EXTRACT = { fr: 'Extraction du souvenir...', en: 'Extracting the memory...' };
const RESTORED = { fr: 'Souvenir restauré, bonne dégustation !', en: 'Memory restored, enjoy!' };

let ticker = null;
function stopTicker() {
  if (ticker) clearInterval(ticker);
  ticker = null;
}

export default {
  name: 'loader',
  routes: [{ path: '/machine-a-cafe', element: <CoffeePage /> }],
  nav: [{ to: '/machine-a-cafe', label: { fr: 'Machine à café', en: 'Coffee machine' } }],
  init() {
    // 1. Chargement initial + navigation + appels API (via le bridge du musée)
    // Pas de machine à l'arrivée sur le site : l'accueil a déjà sa propre animation d'ouverture.
    // Le loader ne s'active qu'une fois le visiteur installé (2,5 s après le lancement).
    const ARM_DELAY = 2500;
    const startedAt = Date.now();
    const armed = () => Date.now() - startedAt > ARM_DELAY;

    // Le visiteur choisit sur la page « Machine à café » quand la machine apparaît.
    let usingBar = false;
    registerLoader({
      show: () => {
        if (!armed()) return;
        usingBar = loadPrefs().when !== 'always';
        if (usingBar) showBar();
        else getLoader().start();
      },
      hide: () => {
        if (usingBar) { hideBar(); return; }
        if (!ticker) getLoader().stop();
      }
    });

    // 2. Ouverture d'un souvenir pas encore restauré : progression réelle pendant l'« extraction »
    window.addEventListener('msf:restoring', (e) => {
      const duration = e.detail?.duration || 0;
      if (duration < 300) return; // mouvement réduit ou restauration instantanée : pas de modale
      if (!armed()) return;       // arrivée directe sur une fiche : pas de modale au lancement
      if (loadPrefs().when === 'never') return;
      const l = getLoader();
      l.start({ progress: 0, message: EXTRACT[getApiLang()] });
      const t0 = Date.now();
      stopTicker();
      ticker = setInterval(() => {
        l.setProgress(Math.min(95, ((Date.now() - t0) / duration) * 100));
        // Sécurité : si la restauration n'aboutit pas (réseau coupé), on n'immobilise pas le visiteur
        if (Date.now() - t0 > duration + 4000) {
          stopTicker();
          l.stop({ success: false });
        }
      }, 80);
    });

    window.addEventListener('msf:restored', () => {
      if (!ticker) return;
      stopTicker();
      getLoader().setProgress(100).stop({ message: RESTORED[getApiLang()] });
    });
  }
};
