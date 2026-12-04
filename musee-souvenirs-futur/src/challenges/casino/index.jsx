import CasinoPage from './CasinoPage.jsx';
import { CasinoDoorLink, CasinoHomeTile, LostToken } from './Gate.jsx';
import { restoreCasinoFromServer } from './persist.js';
import { CasinoNotFound } from './Extras.jsx';

// Pas d'entrée de menu fixe : le lien « Casino » apparaît dans l'en-tête
// seulement une fois la porte ouverte (voir Gate.jsx et access.js).
export default {
  name: 'casino',
  // Au démarrage : récupère la progression sauvegardée sur le serveur si le navigateur l'a perdue.
  init: () => { restoreCasinoFromServer(); },
  routes: [
    {
      path: '/casino',
      element: <CasinoPage />,
    },
    {
      // Page 404 thématisée pour toute adresse inconnue sous /casino
      path: '/casino/*',
      element: <CasinoNotFound />,
    },
  ],
  nav: [],
  slots: {
    'header.after': CasinoDoorLink,
    'home.after': CasinoHomeTile,
    'exhibit.after': LostToken,
  },
};
