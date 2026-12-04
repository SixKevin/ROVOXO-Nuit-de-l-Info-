import { usePrefs } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { useI18n } from '../i18n/index.jsx';
import { Link } from 'react-router-dom';
import { ENUM_LEVELS } from '../lib/labels.js';
import { useState } from 'react';
import { speakText, speechSupported, useVoicesReady } from '../lib/speech.js';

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

const VOICES = [
  ['auto', 'a11y.voiceAuto', 'a11y.voiceAutoHelp', 'M12 4 v16 M7 8 v8 M17 8 v8 M2 11 v2 M22 11 v2'],
  ['female', 'a11y.voiceFemale', 'a11y.voiceFemaleHelp', 'M12 3 a5 5 0 1 0 0.01 0 M12 13 v8 M8 17 h8'],
  ['male', 'a11y.voiceMale', 'a11y.voiceMaleHelp', 'M10 9 a5 5 0 1 0 0.01 0 M14 6 l6 -3 M20 3 h-5 M20 3 v5'],
  ['echo', 'a11y.voiceEcho', 'a11y.voiceEchoHelp', 'M6 8 h12 v10 h-12 z M9 12 h1 M14 12 h1 M10 15 h4 M12 4 v4 M4 12 h2 M18 12 h2']
];

/** Choix de la voix de lecture, avec un exemple à écouter pour chaque voix. */
function VoiceChoice({ prefs, setPref, t }) {
  useVoicesReady(); // relit la liste quand le navigateur a chargé ses voix
  const [playing, setPlaying] = useState(null);
  if (!speechSupported()) return <p className="choice__help">{t('a11y.voiceUnsupported')}</p>;
  function play(style) {
    if (playing === style) { window.speechSynthesis.cancel(); setPlaying(null); return; }
    setPlaying(style);
    speakText(t('a11y.voiceSample'), { style, onEnd: () => setPlaying(null) });
  }
  return (
    <fieldset className="choice voice-choice">
      <legend>{t('a11y.voice')}</legend>
      <p className="choice__help">{t('a11y.voiceHelp')}</p>
      <div className="voice-choice__grid">
        {VOICES.map(([value, label, help, icon]) => (
          <div key={value} className={`voice-card ${prefs.voice === value ? 'is-checked' : ''}`}>
            <label className="voice-card__main">
              <input type="radio" name="voice" value={value} checked={prefs.voice === value} onChange={() => setPref('voice', value)} />
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={icon} /></svg>
              <span className="voice-card__label">{t(label)}</span>
              <span className="voice-card__help">{t(help)}</span>
            </label>
            <button type="button" className="btn btn--ghost btn--small voice-card__try" onClick={() => play(value)} aria-pressed={playing === value}>
              {playing === value ? t('a11y.voiceStop') : t('a11y.voiceTry')}<span className="sr-only"> : {t(label)}</span>
            </button>
          </div>
        ))}
      </div>
      <div className="voice-choice__rate" role="group" aria-label={t('a11y.voiceRate')}>
        <span className="voice-choice__rate-label">{t('a11y.voiceRate')}</span>
        {[['slow', 'a11y.rateSlow'], ['normal', 'a11y.rateNormal'], ['fast', 'a11y.rateFast']].map(([v, l]) => (
          <label key={v} className={`choice__opt ${prefs.voiceRate === v ? 'is-checked' : ''}`}>
            <input type="radio" name="voiceRate" value={v} checked={prefs.voiceRate === v} onChange={() => setPref('voiceRate', v)} />
            <span>{t(l)}</span>
          </label>
        ))}
      </div>
      <p className="choice__help">{t('a11y.voiceNote')}</p>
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
        <VoiceChoice prefs={prefs} setPref={setPref} t={t} />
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
