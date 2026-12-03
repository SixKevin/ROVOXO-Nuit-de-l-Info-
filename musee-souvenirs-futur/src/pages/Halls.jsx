import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import { HallGrid } from './Home.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function Halls() {
  const { t } = useI18n();
  usePageTitle(t('nav.halls'));
  const { data, error, loading, reload } = useFetch('/halls');
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>{t('halls.title')}</h1>
        <p className="lead measure">{t('halls.lead')}</p>
      </header>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && <HallGrid halls={data} />}
    </div>
  );
}
