import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function NotFound() {
  const { t } = useI18n();
  usePageTitle(t('nf.docTitle'));
  return (
    <div className="page container--narrow stack notfound">
      <p className="notfound__code" aria-hidden="true">404</p>
      <h1>{t('nf.title')}</h1>
      <p className="lead">{t('nf.text')}</p>
      <div className="cluster">
        <Link className="btn" to="/">{t('state.home')}</Link>
        <Link className="btn btn--ghost" to="/recherche">{t('nf.search')}</Link>
      </div>
    </div>
  );
}
