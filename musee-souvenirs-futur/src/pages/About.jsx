import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';

export default function About() {
  usePageTitle('À propos');
  return (
    <div className="page container--narrow prose-block stack" style={{ '--stack': 'var(--sp-5)' }}>
      <h1>À propos du musée</h1>
      <p className="lead">Le Musée des Souvenirs du Futur est né pendant la Nuit de l'Info 2026, 20e édition, autour d'un sujet : créer le musée des réussites de l'Humanité entre 2006 et 2046.</p>

      <section className="stack">
        <h2>Le principe</h2>
        <p>Écho, une intelligence artificielle un peu mystérieuse, vous a projeté en 2046 puis ramené en 2026. Les souvenirs de ce voyage s'effacent : chaque pièce que vous ouvrez est restaurée, et la jauge « L'Humanité se souvient » additionne les visites de tous les visiteurs.</p>
      </section>

      <section className="stack">
        <h2>Le vrai et l'imaginé</h2>
        <p>Les pièces datées de 2006 à 2026 sont <strong>réelles</strong> et accompagnées de leurs sources. Les pièces datées de 2027 à 2046 sont des <strong>souvenirs du futur</strong> : elles sont imaginées, et toujours signalées comme telles. Les personnages de ces pièces sont fictifs.</p>
      </section>

      <section className="stack">
        <h2>L'intelligence artificielle</h2>
        <p>Écho répond grâce à un modèle Gemini de Google, appelé depuis notre serveur : aucune clé n'est exposée dans votre navigateur. Écho ne connaît que le contenu du musée et peut se tromper. Aucune donnée personnelle n'est demandée : votre visite est associée à un identifiant anonyme.</p>
      </section>

      <section className="stack">
        <h2>Crédits</h2>
        <p>Conception et développement : une équipe de quatre étudiants en BUT Informatique de l'IUT de Calais. Polices : Gloock et Atkinson Hyperlegible (Braille Institute), sous licence libre. Illustrations dessinées pour le projet.</p>
        <p><Link to="/accessibilite">Réglages et déclaration d'accessibilité</Link></p>
      </section>
    </div>
  );
}
