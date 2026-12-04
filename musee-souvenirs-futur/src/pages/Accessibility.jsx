import { usePrefs } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { useI18n } from '../i18n/index.jsx';
import { Link } from 'react-router-dom';
import { ENUM_LEVELS } from '../lib/labels.js';

function Choice({ legend, name, value, options, onChange, help }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {help && <p className="choice__help">{help}</p>}
      <div className="choice__opts">
        {options.map(([v, l]) => (
          <label key={v} className={`choice__opt ${value === v ? 'is-checked' : ''}`}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{l}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Accessibility() {
  const { t } = useI18n();
  usePageTitle(t('a11y.title'));
  const { prefs, setPref, reset } = usePrefs();
  return (
    <div className="page container--narrow">
      <header className="page__head stack">
        <h1>{t('a11y.title')}</h1>
        <p className="lead">{t('a11y.lead')}</p>
      </header>

      <div className="stack" style={{ '--stack': 'var(--sp-5)' }}>
        <Choice legend={t('a11y.text')} name="text" value={prefs.text} onChange={(v) => setPref('text', v)}
          options={[['m', t('a11y.textM')], ['lg', t('a11y.textL')], ['xl', t('a11y.textXL')]]} />
        <Choice legend={t('a11y.contrast')} name="contrast" value={prefs.contrast} onChange={(v) => setPref('contrast', v)}
          options={[['normal', t('a11y.contrastN')], ['high', t('a11y.contrastH')]]} />
        <Choice legend={t('a11y.motion')} name="motion" value={prefs.motion} onChange={(v) => setPref('motion', v)}
          help={t('a11y.motionHelp')}
          options={[['auto', t('a11y.motionAuto')], ['reduce', t('a11y.motionReduce')]]} />
        <Choice legend={t('a11y.fade')} name="fade" value={prefs.fade} onChange={(v) => setPref('fade', v)}
          help={t('a11y.fadeHelp')}
          options={[['on', t('a11y.on')], ['off', t('a11y.off')]]} />
        <Choice legend={t('a11y.level')} name="level" value={prefs.level} onChange={(v) => setPref('level', v)}
          help={t('a11y.levelHelp')}
          options={ENUM_LEVELS.map((k) => [k, t(`level.${k}`)])} />
        <p className="choice__help">{t('a11y.coffee')} <Link to="/machine-a-cafe">{t('a11y.coffeeLink')}</Link></p>
        <div><button className="btn btn--ghost" onClick={reset}>{t('a11y.reset')}</button></div>
      </div>

      <section className="section stack prose-block">
        <h2>{t('a11y.planned')}</h2>
        <ul>
          {t('a11y.list').map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p>{t('a11y.report')}</p>
      </section>
    </div>
  );
}
