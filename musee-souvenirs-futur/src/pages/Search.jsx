import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.jsx';
import { Empty, ErrorState } from '../components/States.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import { isNonsense, triggerTimeJump } from '../components/EasterEggs.jsx';

const SUGGESTIONS = ['hasard', 'climat', 'espace', 'accessibilité', 'concours Lépine', 'Calais'];

export default function Search() {
  usePageTitle('Rechercher');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [state, setState] = useState({ items: null, error: null, loading: false });

  useEffect(() => setInput(q), [q]);

  useEffect(() => {
    if (q.trim().length < 2) { setState({ items: null, error: null, loading: false }); return; }
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api.get('/search', { q, limit: 30 })
      .then((r) => {
        if (!alive) return;
        setState({ items: r.items, error: null, loading: false });
        if (isNonsense(q, r.items.length)) triggerTimeJump();
      })
      .catch((error) => alive && setState({ items: null, error, loading: false }));
    return () => { alive = false; };
  }, [q]);

  function submit(e) {
    e.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  }

  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>Rechercher dans les souvenirs</h1>
        <form className="searchbar" role="search" onSubmit={submit}>
          <label htmlFor="q" className="sr-only">Rechercher une réussite, une personne, un thème</label>
          <Icon name="search" />
          <input id="q" type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Une invention, un nom, un thème…" autoComplete="off" />
          <button className="btn" type="submit">Rechercher</button>
        </form>
        <div className="cluster" aria-label="Recherches suggérées">
          {SUGGESTIONS.map((s) => <Link key={s} className="chip" to={`/recherche?q=${encodeURIComponent(s)}`}>{s}</Link>)}
        </div>
      </header>

      <div aria-live="polite">
        {state.error && <ErrorState error={state.error} onRetry={() => setParams({ q })} />}
        {state.items && state.items.length > 0 && (
          <>
            <p className="results-count">{state.items.length} souvenir{state.items.length > 1 ? 's' : ''} pour « {q} »</p>
            <ul role="list" className="grid-cards">
              {state.items.map((e) => <li key={e.id}><ExhibitCard exhibit={e} headingLevel={2} /></li>)}
            </ul>
          </>
        )}
        {state.items && state.items.length === 0 && (
          <Empty title={`Aucun souvenir pour « ${q} »`}>
            <p>Essayez un mot plus simple, ou demandez directement à Écho, il a peut-être une piste.</p>
            <Link className="btn" to="/salles">Parcourir les salles</Link>
          </Empty>
        )}
      </div>
    </div>
  );
}
