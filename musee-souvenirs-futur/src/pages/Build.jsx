// « Construire 2046 » : l'appel à l'action de fin de visite.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';
import Icon from '../components/Icon.jsx';

const PATHS = [
  { id: 'sante', icon: 'heart', title: 'Prendre soin du vivant', actions: ['Donner son sang ou s\'inscrire au registre des donneurs de moelle osseuse.', 'Participer à un projet de science participative sur la biodiversité près de chez soi.', 'Se former aux premiers secours : c\'est court et ça sauve des vies.'] },
  { id: 'energie', icon: 'sun', title: 'Refroidir la planète', actions: ['Mesurer son empreinte carbone et choisir une seule action à tenir pendant un mois.', 'Rejoindre une coopérative citoyenne d\'énergie renouvelable.', 'Proposer à son école ou son entreprise un défi de sobriété énergétique.'] },
  { id: 'numerique', icon: 'chip', title: 'Un numérique pour tous', actions: ['Apprendre les bases de la programmation, puis les transmettre à quelqu\'un.', 'Contribuer à un logiciel libre ou à Wikipédia, même pour corriger une faute.', 'Rendre son prochain site web accessible au clavier et aux lecteurs d\'écran.'] },
  { id: 'espace', icon: 'rocket', title: 'Explorer pour mieux voir', actions: ['Rejoindre un club d\'astronomie ou une soirée d\'observation.', 'Analyser de vraies données scientifiques sur une plateforme de science participative.', 'Ramasser les déchets d\'une plage : l\'océan commence au bord de l\'eau.'] },
  { id: 'collectifs', icon: 'hands', title: 'Faire ensemble', actions: ['Apporter un objet cassé au Repair Café le plus proche.', 'Créer une boîte à partage ou une grainothèque dans sa rue.', 'Donner une heure par semaine à une association de son quartier.'] },
  { id: 'insolite', icon: 'spark', title: 'Oser l\'idée bizarre', actions: ['Noter chaque idée farfelue dans un carnet, même celles qui font rire.', 'Participer à un hackathon… comme la Nuit de l\'Info !', 'Présenter un prototype au concours Lépine ou à un fab lab.'] }
];

export default function Build() {
  usePageTitle('Construire 2046');
  const [chosen, setChosen] = useState(null);
  const path = PATHS.find((p) => p.id === chosen);
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>Construire 2046</h1>
        <p className="lead measure">J'ai vu 2046. Ce futur n'est pas écrit : il a été construit par des gens ordinaires qui ont commencé petit. Par quoi voulez-vous commencer ?</p>
      </header>

      <div className="build" role="group" aria-label="Choisir une piste">
        {PATHS.map((p) => (
          <button key={p.id} className={`build__pick ${chosen === p.id ? 'is-active' : ''}`} style={{ '--accent': `var(--hall-${p.id})` }} aria-pressed={chosen === p.id} onClick={() => setChosen(p.id)}>
            <Icon name={p.icon} size={28} />
            <span>{p.title}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {path && (
          <section className="build__result stack" style={{ '--accent': `var(--hall-${path.id})` }} aria-labelledby="build-title">
            <h2 id="build-title">{path.title} : trois premiers pas</h2>
            <ol className="build__steps">
              {path.actions.map((a) => <li key={a}>{a}</li>)}
            </ol>
            <div className="cluster">
              <Link className="btn" to={`/salles/${path.id}`}>Revoir les souvenirs de cette salle</Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
