import { usePrefs } from '../hooks/usePrefs.jsx';
import { usePageTitle } from '../components/Layout.jsx';
import { LEVEL_LABELS } from '../lib/labels.js';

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
  usePageTitle('Accessibilité');
  const { prefs, setPref, reset } = usePrefs();
  return (
    <div className="page container--narrow">
      <header className="page__head stack">
        <h1>Accessibilité</h1>
        <p className="lead">Un musée ouvert à toutes et tous. Réglez la visite selon vos besoins : vos choix sont gardés sur cet appareil.</p>
      </header>

      <div className="stack" style={{ '--stack': 'var(--sp-5)' }}>
        <Choice legend="Taille du texte" name="text" value={prefs.text} onChange={(v) => setPref('text', v)}
          options={[['m', 'Normale'], ['lg', 'Grande'], ['xl', 'Très grande']]} />
        <Choice legend="Contraste" name="contrast" value={prefs.contrast} onChange={(v) => setPref('contrast', v)}
          options={[['normal', 'Normal'], ['high', 'Renforcé']]} />
        <Choice legend="Animations" name="motion" value={prefs.motion} onChange={(v) => setPref('motion', v)}
          help="« Automatique » suit le réglage de votre appareil."
          options={[['auto', 'Automatique'], ['reduce', 'Réduites']]} />
        <Choice legend="Effet « souvenirs qui s'effacent »" name="fade" value={prefs.fade} onChange={(v) => setPref('fade', v)}
          help="Les lettres pâlies peuvent gêner la lecture. Désactivez l'effet pour afficher tous les textes en clair."
          options={[['on', 'Activé'], ['off', 'Désactivé']]} />
        <Choice legend="Écho me parle comme pour" name="level" value={prefs.level} onChange={(v) => setPref('level', v)}
          help="« Lecture facile » utilise des phrases courtes et des mots simples (FALC)."
          options={Object.entries(LEVEL_LABELS)} />
        <div><button className="btn btn--ghost" onClick={reset}>Revenir aux réglages par défaut</button></div>
      </div>

      <section className="section stack prose-block">
        <h2>Ce que nous avons prévu</h2>
        <ul>
          <li>Tout le site se parcourt au clavier, avec un focus toujours visible et un lien « Aller au contenu ».</li>
          <li>Police Atkinson Hyperlegible, dessinée pour les personnes malvoyantes.</li>
          <li>Contrastes conformes au niveau AA des WCAG, et un mode renforcé.</li>
          <li>Les fiches et les visites guidées peuvent être lues à voix haute.</li>
          <li>Les lettres pâlies restent lues en entier par les lecteurs d'écran.</li>
          <li>Les animations respectent le réglage « réduire les animations » de votre appareil.</li>
          <li>Aucun compte n'est demandé : le musée est ouvert sans inscription.</li>
        </ul>
        <p>Un obstacle pendant votre visite ? Dites-le à Écho, ou signalez-le sur le dépôt du projet.</p>
      </section>
    </div>
  );
}
