import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';

export default function Tours() {
  usePageTitle('Visites guidées');
  const { data, error, loading, reload } = useFetch('/tours');
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>Visites guidées</h1>
        <p className="lead measure">Écho vous accompagne d'une pièce à l'autre et vous raconte ce dont il se souvient. Chaque étape restaure un souvenir. Vous pouvez écouter la narration à voix haute.</p>
      </header>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <ul role="list" className="tour-list tour-list--big">
          {data.map((t) => (
            <li key={t.id}>
              <Link to={`/visites/${t.id}`} className="tour-item">
                <span className="tour-item__dur">{t.duration} min, {t.stepCount} étapes</span>
                <span className="tour-item__title">{t.title}</span>
                <span className="tour-item__intro">{t.intro}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
