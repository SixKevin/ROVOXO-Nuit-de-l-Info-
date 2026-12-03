import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import { HallGrid } from './Home.jsx';

export default function Halls() {
  usePageTitle('Les salles');
  const { data, error, loading, reload } = useFetch('/halls');
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>Les salles du musée</h1>
        <p className="lead measure">Chaque salle rassemble des réussites réelles, entre 2006 et 2026, et des souvenirs rapportés de 2046. Entrez où vous voulez : il n'y a pas de sens de visite.</p>
      </header>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && <HallGrid halls={data} />}
    </div>
  );
}
