// États partagés : chargement, erreur, vide.
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export function Loading({ label = 'Écho rassemble ses souvenirs…' }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="state__pulse" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Ce souvenir ne répond pas' }) {
  const notFound = error?.status === 404;
  return (
    <div className="state state--error" role="alert">
      <h2>{notFound ? 'Ce souvenir n\'existe pas (ou plus)' : title}</h2>
      <p>{notFound ? 'La page demandée est introuvable. Elle a peut-être été effacée par le voyage dans le temps.' : error?.message || 'Une erreur inattendue est survenue.'}</p>
      <div className="cluster">
        {onRetry && !notFound && <button className="btn" onClick={onRetry}>Réessayer</button>}
        <Link className="btn btn--ghost" to="/">Retour à l'accueil</Link>
      </div>
    </div>
  );
}

export function Empty({ title, children, icon = 'search' }) {
  return (
    <div className="state state--empty">
      <Icon name={icon} size={32} />
      <h2>{title}</h2>
      {children}
    </div>
  );
}
