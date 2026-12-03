import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState, Empty } from '../components/States.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import { TYPE_LABELS, ERA_LABELS } from '../lib/labels.js';

export default function Hall() {
  const { id } = useParams();
  const { data, error, loading, reload } = useFetch(`/halls/${id}`);
  const { restored } = useVisitor();
  const [era, setEra] = useState('');
  const [type, setType] = useState('');
  usePageTitle(data?.name);

  const items = useMemo(
    () => (data?.exhibits || []).filter((e) => (!era || e.era === era) && (!type || e.type === type)),
    [data, era, type]
  );

  if (loading && !data) return <div className="page container"><Loading /></div>;
  if (error) return <div className="page container"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data) return null;

  const done = data.exhibits.filter((e) => restored.has(e.id)).length;

  return (
    <div className="page" style={{ '--accent': `var(${data.accent})` }}>
      <header className="hall-head">
        <div className="container stack">
          <nav aria-label="Fil d'Ariane" className="crumbs"><Link to="/salles">Les salles</Link> <span aria-hidden="true">/</span> <span aria-current="page">{data.name}</span></nav>
          <div className="hall-head__title">
            <span className="hall-head__icon" aria-hidden="true"><Icon name={data.icon} size={40} /></span>
            <h1>{data.name}</h1>
          </div>
          <p className="lead measure">{data.description}</p>
          <p className="hall-head__progress">{done} souvenir{done > 1 ? 's' : ''} restauré{done > 1 ? 's' : ''} sur {data.exhibits.length} dans cette salle</p>
        </div>
      </header>

      <div className="container">
        <form className="filters" aria-label="Filtrer les pièces" onSubmit={(e) => e.preventDefault()}>
          <label>
            <span>Époque</span>
            <select value={era} onChange={(e) => setEra(e.target.value)}>
              <option value="">Toutes</option>
              {Object.entries(ERA_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label>
            <span>Type</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Tous</option>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <p className="filters__count" aria-live="polite">{items.length} pièce{items.length > 1 ? 's' : ''}</p>
        </form>

        {items.length ? (
          <ul role="list" className="grid-cards">
            {items.map((e) => <li key={e.id}><ExhibitCard exhibit={e} headingLevel={2} /></li>)}
          </ul>
        ) : (
          <Empty title="Aucune pièce ne correspond">
            <p>Essayez une autre époque ou un autre type.</p>
            <button className="btn" onClick={() => { setEra(''); setType(''); }}>Afficher toutes les pièces</button>
          </Empty>
        )}
      </div>
    </div>
  );
}
