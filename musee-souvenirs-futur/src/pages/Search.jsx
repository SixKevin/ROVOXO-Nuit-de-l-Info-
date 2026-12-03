import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.jsx';
import { Empty, ErrorState } from '../components/States.jsx';
import ExhibitCard from '../components/ExhibitCard.jsx';
import Icon from '../components/Icon.jsx';
import { isNonsense, triggerTimeJump } from '../components/EasterEggs.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function Search() {
  const { t, lang } = useI18n();
  const SUGGESTIONS = t('search.suggestions');
  usePageTitle(t('nav.search'));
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
  }, [q, lang]);

  function submit(e) {
    e.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  }

  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>{t('search.title')}</h1>
        <form className="searchbar" role="search" onSubmit={submit}>
          <label htmlFor="q" className="sr-only">{t('search.label')}</label>
          <Icon name="search" />
          <input id="q" type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('search.placeholder')} autoComplete="off" />
          <button className="btn" type="submit">{t('search.submit')}</button>
        </form>
        <div className="cluster" aria-label={t('search.suggested')}>
          {SUGGESTIONS.map((s) => <Link key={s} className="chip" to={`/recherche?q=${encodeURIComponent(s)}`}>{s}</Link>)}
        </div>
      </header>

      <div aria-live="polite">
        {state.error && <ErrorState error={state.error} onRetry={() => setParams({ q })} />}
        {state.items && state.items.length > 0 && (
          <>
            <p className="results-count">{t('search.count', { n: state.items.length, q })}</p>
            <ul role="list" className="grid-cards">
              {state.items.map((e) => <li key={e.id}><ExhibitCard exhibit={e} headingLevel={2} /></li>)}
            </ul>
          </>
        )}
        {state.items && state.items.length === 0 && (
          <Empty title={t('search.emptyTitle', { q })}>
            <p>{t('search.emptyText')}</p>
            <Link className="btn" to="/salles">{t('search.browse')}</Link>
          </Empty>
        )}
      </div>
    </div>
  );
}
