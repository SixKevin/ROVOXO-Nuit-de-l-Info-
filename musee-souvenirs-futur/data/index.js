// Point d'entrée unique des données.
// Imports JSON statiques : ils sont embarqués dans le bundle de la function Netlify
// (pas de lecture disque au runtime → aucun souci de chemin en serverless).
// Ajouter une salle = créer data/exhibits/<salle>.json + 1 import ci-dessous.
import halls from './halls.json' with { type: 'json' };
import tours from './tours.json' with { type: 'json' };
import exhibitions from './exhibitions.json' with { type: 'json' };

import sante from './exhibits/sante.json' with { type: 'json' };
import energie from './exhibits/energie.json' with { type: 'json' };
import numerique from './exhibits/numerique.json' with { type: 'json' };
import espace from './exhibits/espace.json' with { type: 'json' };
import collectifs from './exhibits/collectifs.json' with { type: 'json' };
import insolite from './exhibits/insolite.json' with { type: 'json' };

export const exhibits = [...sante, ...energie, ...numerique, ...espace, ...collectifs, ...insolite];
export { halls, tours, exhibitions };
