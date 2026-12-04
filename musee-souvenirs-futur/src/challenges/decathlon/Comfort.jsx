// « Confort de lecture » : lecture épurée, police dyslexie, taille du texte (préférence du musée).
import { useId } from 'react';
import { Link } from 'react-router-dom';
import { usePrefs } from '../../hooks/usePrefs.jsx';
import { useDk } from './i18n.js';

export default function Comfort({ prefs, setPrefs, className = '' }) {
  const { t } = useDk();
  const { prefs: museum, setPref } = usePrefs();
  const name = useId();
  const sizes = [['m', 'size.normal'], ['lg', 'size.large'], ['xl', 'size.xlarge']];
  return (
    <details className={`dk-comfort ${className}`}>
      <summary>{t('tools.label')}</summary>
      <div className="dk-comfort__panel">
        <label className="dk-check"><input type="checkbox" checked={prefs.calm} onChange={(e) => setPrefs('calm', e.target.checked)} /> {t('tools.calm')}</label>
        <label className="dk-check"><input type="checkbox" checked={prefs.dys} onChange={(e) => setPrefs('dys', e.target.checked)} /> {t('tools.dys')}</label>
        <fieldset className="dk-sizes">
          <legend>{t('tools.size')}</legend>
          {sizes.map(([k, key], i) => (
            <label key={k} className={`dk-sizes__opt dk-sizes__opt--${i}`}>
              <input type="radio" name={`${name}-text`} checked={museum.text === k} onChange={() => setPref('text', k)} />
              <span aria-hidden="true">A</span><span className="sr-only">{t(key)}</span>
            </label>
          ))}
        </fieldset>
        <Link to="/accessibilite" className="dk-small">{t('tools.more')}</Link>
      </div>
    </details>
  );
}
