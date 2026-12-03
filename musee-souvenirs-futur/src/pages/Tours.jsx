import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { usePrefs } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import Icon from '../components/Icon.jsx';
import { api } from '../api/client.js';

const IDEAS = ['l\'espace', 'les inventions bizarres', 'le climat', 'la santé', 'l\'entraide', 'les robots'];

export default function Tours() {
  usePageTitle('Visites guidées');
  const { data, error, loading, reload } = useFetch('/tours');
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>Visites guidées</h1>
        <p className="lead measure">Écho vous accompagne d'une pièce à l'autre et vous raconte ce dont il se souvient. Chaque étape restaure un souvenir. Vous pouvez écouter la narration à voix haute.</p>
      </header>

      <CustomTourForm />

      <h2 className="section__title" style={{ marginTop: 'var(--sp-7)' }}>Les visites d'Écho</h2>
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

/** Bonus : Écho compose une visite à partir des centres d'intérêt du visiteur. */
function CustomTourForm() {
  const navigate = useNavigate();
  const { prefs } = usePrefs();
  const [interests, setInterests] = useState('');
  const [duration, setDuration] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (!interests.trim()) {
      setError('Dites à Écho ce qui vous intéresse, même en quelques mots.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { result } = await api.task('musee.visite-sur-mesure', { interests: interests.trim(), duration, level: prefs.level });
      if (!result?.steps?.length) throw new Error('Visite vide');
      sessionStorage.setItem('msf.customTour', JSON.stringify(result));
      navigate('/visites/sur-mesure');
    } catch (err) {
      setError(err.status === 429 ? err.message : 'Écho n\'a pas réussi à composer la visite. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="custom-tour" aria-labelledby="custom-title">
      <div className="stack">
        <h2 id="custom-title"><Icon name="compass" size={28} /> Une visite rien que pour vous</h2>
        <p className="measure">Dites à Écho ce qui vous passionne : il fouille dans ses souvenirs et compose un parcours à votre mesure.</p>
      </div>
      <form className="custom-tour__form" onSubmit={submit} noValidate>
        <label className="custom-tour__field">
          <span>Ce qui m'intéresse</span>
          <input
            type="text"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="Par exemple : les robots, l'océan, les idées farfelues"
            maxLength={200}
            aria-describedby={error ? 'custom-error' : undefined}
            aria-invalid={Boolean(error)}
          />
        </label>
        <div className="cluster" role="group" aria-label="Idées">
          {IDEAS.map((i) => (
            <button key={i} type="button" className="chip" onClick={() => setInterests((v) => (v ? `${v}, ${i}` : i))}>+ {i}</button>
          ))}
        </div>
        <label className="custom-tour__field custom-tour__field--small">
          <span>Durée</span>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={5}>5 minutes</option>
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
          </select>
        </label>
        {error && <p id="custom-error" className="form-error" role="alert">{error}</p>}
        <div>
          <button className="btn btn--memory" type="submit" disabled={busy}>
            {busy ? 'Écho compose votre visite…' : 'Composer ma visite'}
          </button>
        </div>
      </form>
    </section>
  );
}
