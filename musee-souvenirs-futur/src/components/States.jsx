// États partagés : chargement, erreur, vide.
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

export function Loading({ label }) {
  const { t } = useI18n();
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="state__pulse" aria-hidden="true" />
      <p>{label || t('state.loading')}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry, title }) {
  const { t } = useI18n();
  const notFound = error?.status === 404;
  return (
    <div className="state state--error" role="alert">
      <h2>{notFound ? t('state.notFoundTitle') : title || t('state.errorTitle')}</h2>
      <p>{notFound ? t('state.notFoundText') : error?.message || t('state.unexpected')}</p>
      <div className="cluster">
        {onRetry && !notFound && <button className="btn" onClick={onRetry}>{t('state.retry')}</button>}
        <Link className="btn btn--ghost" to="/">{t('state.home')}</Link>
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
