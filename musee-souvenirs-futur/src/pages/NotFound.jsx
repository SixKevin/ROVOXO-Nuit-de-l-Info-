import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';

export default function NotFound() {
  usePageTitle('Page introuvable');
  return (
    <div className="page container--narrow stack notfound">
      <p className="notfound__code" aria-hidden="true">404</p>
      <h1>Ce souvenir s'est complètement effacé</h1>
      <p className="lead">La page demandée n'existe pas, ou le voyage dans le temps l'a emportée.</p>
      <div className="cluster">
        <Link className="btn" to="/">Retour à l'accueil</Link>
        <Link className="btn btn--ghost" to="/recherche">Rechercher un souvenir</Link>
      </div>
    </div>
  );
}
