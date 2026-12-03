import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { usePrefs } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import Icon from '../components/Icon.jsx';
import { api } from '../api/client.js';
import { useI18n } from '../i18n/index.jsx';

export default function Tours() {
  const { t } = useI18n();
  usePageTitle(t('tours.title'));
  const { data, error, loading, reload } = useFetch('/tours');
  return (
    <div className="page container">
      <header className="page__head stack">
        <h1>{t('tours.title')}</h1>
        <p className="lead measure">{t('tours.lead')}</p>
      </header>

      <CustomTourForm />

      <h2 className="section__title" style={{ marginTop: 'var(--sp-7)' }}>{t('tours.echo')}</h2>
      {loading && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <ul role="list" className="tour-list tour-list--big">
          {data.map((tour) => (
            <li key={tour.id}>
              <Link to={`/visites/${tour.id}`} className="tour-item">
                <span className="tour-item__dur">{t('tours.meta', { d: tour.duration, n: tour.stepCount })}</span>
                <span className="tour-item__title">{tour.title}</span>
                <span className="tour-item__intro">{tour.intro}</span>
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
  const { t } = useI18n();
  const IDEAS = t('custom.ideasList');
  const [interests, setInterests] = useState('');
  const [duration, setDuration] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (!interests.trim()) {
      setError(t('custom.empty'));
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
      setError(err.status === 429 ? err.message : t('custom.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="custom-tour" aria-labelledby="custom-title">
      <div className="stack">
        <h2 id="custom-title"><Icon name="compass" size={28} /> {t('custom.title')}</h2>
        <p className="measure">{t('custom.lead')}</p>
      </div>
      <form className="custom-tour__form" onSubmit={submit} noValidate>
        <label className="custom-tour__field">
          <span>{t('custom.field')}</span>
          <input
            type="text"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder={t('custom.placeholder')}
            maxLength={200}
            aria-describedby={error ? 'custom-error' : undefined}
            aria-invalid={Boolean(error)}
          />
        </label>
        <div className="cluster" role="group" aria-label={t('custom.ideas')}>
          {IDEAS.map((i) => (
            <button key={i} type="button" className="chip" onClick={() => setInterests((v) => (v ? `${v}, ${i}` : i))}>+ {i}</button>
          ))}
        </div>
        <label className="custom-tour__field custom-tour__field--small">
          <span>{t('custom.duration')}</span>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[5, 10, 15].map((d) => <option key={d} value={d}>{t('custom.minutes', { d })}</option>)}
          </select>
        </label>
        {error && <p id="custom-error" className="form-error" role="alert">{error}</p>}
        <div>
          <button className="btn btn--memory" type="submit" disabled={busy}>
            {busy ? t('custom.busy') : t('custom.submit')}
          </button>
        </div>
      </form>
    </section>
  );
}
