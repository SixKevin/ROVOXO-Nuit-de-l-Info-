// Page « Machine à café » : le visiteur personnalise, en 4 étapes illustrées, le loader Litha utilisé dans tout le musée.
// Aperçu instantané à droite ; « Goûter » lance la vraie modale avec les réglages choisis.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/index.jsx';
import { usePageTitle } from '../../components/Layout.jsx';
import { getLoader, loadPrefs, savePrefs, DEFAULT_PREFS } from './machine.js';
import { MachineArt, CupArt, CardArt, OptionIcon, themeColors } from './Illustrations.jsx';
import LithaRibbon from './LithaRibbon.jsx';
import './coffee.css';

const TXT = {
  fr: {
    title: 'Votre machine à souvenirs',
    lead: 'Pendant les chargements, une machine Litha Espresso vous prépare un café… et extrait vos souvenirs. Composez-la en quatre étapes : l\'aperçu change en direct, et vos choix s\'appliquent à tout le musée.',
    step: 'Étape',
    s1: 'Choisissez votre boisson',
    drinks: { espresso: ['Espresso', 'Court et intense'], long: ['Café long', 'Le verre presque plein'], cappuccino: ['Cappuccino', 'Avec mousse de lait'] },
    s2: 'Choisissez l\'ambiance de la machine',
    themes: { litha: ['Litha classique', 'Crème et vert sauge'], musee: ['Musée', 'Lin, vert forêt, bordeaux'], bordeaux: ['Bordeaux', 'Chaleureux et intense'], nuit: ['Nuit', 'Sombre et doré'] },
    s3: 'Ajoutez les petits plus',
    opts: { autoClose: ['Fermeture après 3 s', 'Compte à rebours sur le bouton ; désactivé, la fenêtre attend votre clic'], humor: ['Messages rigolos', 'Des phrases drôles pendant l\'attente'], steam: ['Vapeur', 'Des volutes au-dessus du verre'], beans: ['Grains de café', 'Ils tombent dans la machine'], sound: ['Son', 'Bruit de la machine et petit « ding »'] },
    on: 'Activé',
    off: 'Désactivé',
    soundHelp: 'Quand le café est prêt, le bouton affiche « Déguster (Fermer - 3s) » et la fenêtre se ferme au bout de 3 secondes. Vous pouvez la fermer avant, avec le bouton ou la touche Échap. Le son reste coupé par défaut et ne démarre qu\'après une action de votre part.',
    s4: 'Quand voir la machine ?',
    when: { always: ['Toujours', 'À chaque chargement et à l\'ouverture d\'un souvenir'], memories: ['Pour les souvenirs', 'Seulement quand un souvenir est extrait'], never: ['Jamais', 'Une simple barre discrète en haut de l\'écran'] },
    motionNote: 'Si votre appareil demande de réduire les animations, la machine reste immobile : seul le niveau du verre change.',
    preview: 'Aperçu en direct',
    previewTitle: 'État en cours (64%)',
    previewMsg: 'Extraction du souvenir...',
    previewBtn: 'Déguster (Fermer)',
    previewBar: 'Vous avez choisi la barre discrète : la machine ne s\'affichera pas.',
    taste: 'Goûter ce café',
    tasteWait: 'Essayer une attente longue',
    saved: 'C\'est enregistré : vos réglages s\'appliquent à tout le musée.',
    reset: 'Revenir aux réglages d\'origine',
    partner: 'Partenaire du défi',
    partnerText: 'Cette machine rend hommage à Litha Espresso, spécialiste de la pause café premium et responsable en entreprise, qui a proposé le défi « Litha Coffee Loading » de la Nuit de l\'Info 2026 avec son agence de Chartres (Café-in Chartres).',
    partnerSite: 'Découvrir Litha Espresso',
    partnerAgency: 'L\'agence de Chartres',
    logoAlt: 'Logo Litha Espresso',
    ribbon: 'Litha Espresso, site officiel',
    newTab: ' (nouvel onglet)',
    devTitle: 'Pour les développeurs',
    devText: 'Ce loader est un composant JavaScript indépendant, publié sur npm sous le nom @rovoxo/litha-coffee-loader.',
    devLink: 'Ouvrir la démo technique'
  },
  en: {
    title: 'Your memory machine',
    lead: 'While pages load, a Litha Espresso machine brews you a coffee… and extracts your memories. Build it in four steps: the preview updates live, and your choices apply to the whole museum.',
    step: 'Step',
    s1: 'Choose your drink',
    drinks: { espresso: ['Espresso', 'Short and intense'], long: ['Long coffee', 'Glass almost full'], cappuccino: ['Cappuccino', 'With milk foam'] },
    s2: 'Choose the machine style',
    themes: { litha: ['Classic Litha', 'Cream and sage green'], musee: ['Museum', 'Linen, forest green, burgundy'], bordeaux: ['Burgundy', 'Warm and rich'], nuit: ['Night', 'Dark and gold'] },
    s3: 'Add the little extras',
    opts: { autoClose: ['Close after 3 s', 'Countdown on the button; when off, the window waits for your click'], humor: ['Funny messages', 'Jokes while you wait'], steam: ['Steam', 'Wisps above the glass'], beans: ['Coffee beans', 'Falling into the machine'], sound: ['Sound', 'Machine noise and a little "ding"'] },
    on: 'On',
    off: 'Off',
    soundHelp: 'When the coffee is ready, the button shows "Enjoy (Close - 3s)" and the window closes after 3 seconds. You can close it earlier with the button or the Escape key. Sound is off by default and only starts after you interact with the page.',
    s4: 'When should the machine appear?',
    when: { always: ['Always', 'On every load and when opening a memory'], memories: ['For memories', 'Only when a memory is extracted'], never: ['Never', 'Just a discreet bar at the top of the screen'] },
    motionNote: 'If your device asks for reduced motion, the machine stays still: only the glass level changes.',
    preview: 'Live preview',
    previewTitle: 'In progress (64%)',
    previewMsg: 'Extracting the memory...',
    previewBtn: 'Enjoy (Close)',
    previewBar: 'You chose the discreet bar: the machine will not be shown.',
    taste: 'Taste this coffee',
    tasteWait: 'Try a long wait',
    saved: 'Saved: your settings apply to the whole museum.',
    reset: 'Restore original settings',
    partner: 'Challenge partner',
    partnerText: 'This machine pays tribute to Litha Espresso, a specialist in premium and responsible workplace coffee, who set the "Litha Coffee Loading" challenge of the Nuit de l\'Info 2026 with its Chartres agency (Café-in Chartres).',
    partnerSite: 'Discover Litha Espresso',
    partnerAgency: 'The Chartres agency',
    logoAlt: 'Litha Espresso logo',
    ribbon: 'Litha Espresso, official website',
    newTab: ' (new tab)',
    devTitle: 'For developers',
    devText: 'This loader is a standalone JavaScript component, published on npm as @rovoxo/litha-coffee-loader.',
    devLink: 'Open the technical demo'
  }
};

const LITHA_SITE = 'https://www.litha-espresso.fr/';
const LITHA_AGENCY = 'https://www.litha-espresso.fr/nos-agences/machine-a-cafe-professionnelle-chartres/';
const LOGO = '/litha/litha-logo.svg'; // logo officiel Litha Espresso (bandeau vert + logo blanc)

/** Tuile de choix illustrée (bouton radio natif, donc clavier et lecteurs d'écran gérés). */
function ChoiceTile({ name, value, current, onChange, art, label, help }) {
  const checked = current === value;
  return (
    <label className={`cafe-tile ${checked ? 'is-checked' : ''}`}>
      <input className="cafe-tile__input" type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      <span className="cafe-tile__art">{art}</span>
      <span className="cafe-tile__label">{label}</span>
      <span className="cafe-tile__help">{help}</span>
      <span className="cafe-tile__check" aria-hidden="true">✓</span>
    </label>
  );
}

/** Interrupteur illustré (case à cocher native présentée comme un switch). */
function SwitchTile({ checked, onChange, icon, label, help, on, off }) {
  return (
    <label className={`cafe-switch ${checked ? 'is-on' : ''}`}>
      <span className="cafe-switch__icon"><OptionIcon name={icon} /></span>
      <span className="cafe-switch__text">
        <span className="cafe-switch__label">{label}</span>
        <span className="cafe-switch__help">{help}</span>
      </span>
      <input className="cafe-switch__input" type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="cafe-switch__track" aria-hidden="true"><span className="cafe-switch__thumb" /></span>
      <span className="cafe-switch__state" aria-hidden="true">{checked ? on : off}</span>
    </label>
  );
}

function Step({ n, title, children, label }) {
  return (
    <fieldset className="cafe-step">
      <legend className="cafe-step__legend">
        <span className="cafe-step__num" aria-hidden="true">{n}</span>
        <span><span className="sr-only">{label} {n} : </span>{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function CoffeePage() {
  const { lang } = useI18n();
  const t = TXT[lang] || TXT.fr;
  usePageTitle(t.title);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [status, setStatus] = useState('');
  const run = useRef(0);
  const statusTimer = useRef(null);

  useEffect(() => { savePrefs(prefs); }, [prefs]);
  useEffect(() => () => { run.current++; clearTimeout(statusTimer.current); }, []);

  function update(key, value) {
    setPrefs((p) => ({ ...p, [key]: value }));
    setStatus(t.saved);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(''), 3000);
  }

  async function taste() {
    const id = ++run.current;
    const l = getLoader();
    l.start({ progress: 0 });
    for (let p = 0; p <= 100; p += 4) {
      if (run.current !== id || !l.isOpen) return;
      l.setProgress(p);
      await new Promise((r) => setTimeout(r, 120));
    }
    l.stop();
  }

  async function tasteWait() {
    const id = ++run.current;
    const l = getLoader();
    l.start();
    await new Promise((r) => setTimeout(r, 4000));
    if (run.current === id && l.isOpen) l.stop();
  }

  const colors = themeColors(prefs.theme);

  return (
    <div className="cafe-wrap">
    <LithaRibbon href={LITHA_SITE} label={`${t.ribbon}${t.newTab}`} />
    <div className="page container cafe">
      <header className="page__head stack cafe__head">
        <h1>{t.title}</h1>
        <p className="lead measure">{t.lead}</p>
      </header>

      <section className="cafe-partner" aria-labelledby="cafe-partner-title">
        <a className="cafe-partner__logo-link" href={LITHA_SITE} target="_blank" rel="noopener noreferrer">
          <img className="cafe-partner__logo" src={LOGO} alt={`${t.logoAlt}${t.newTab}`} width="220" height="170" />
        </a>
        <div className="cafe-partner__text stack" style={{ '--stack': 'var(--sp-2)' }}>
          <h2 id="cafe-partner-title" className="cafe-partner__title">{t.partner}</h2>
          <p>{t.partnerText}</p>
          <div className="cluster">
            <a className="btn btn--small" href={LITHA_SITE} target="_blank" rel="noopener noreferrer">{t.partnerSite}<span className="sr-only">{t.newTab}</span></a>
            <a className="btn btn--ghost btn--small" href={LITHA_AGENCY} target="_blank" rel="noopener noreferrer">{t.partnerAgency}<span className="sr-only">{t.newTab}</span></a>
          </div>
        </div>
      </section>

      <div className="cafe__layout">
        <div className="cafe__steps">
          <Step n={1} title={t.s1} label={t.step}>
            <div className="cafe-tiles cafe-tiles--3">
              {Object.entries(t.drinks).map(([key, [label, help]]) => (
                <ChoiceTile key={key} name="drink" value={key} current={prefs.drink} onChange={(v) => update('drink', v)} art={<CupArt drink={key} />} label={label} help={help} />
              ))}
            </div>
          </Step>

          <Step n={2} title={t.s2} label={t.step}>
            <div className="cafe-tiles cafe-tiles--4">
              {Object.entries(t.themes).map(([key, [label, help]]) => (
                <ChoiceTile key={key} name="theme" value={key} current={prefs.theme} onChange={(v) => update('theme', v)} art={<CardArt theme={key} />} label={label} help={help} />
              ))}
            </div>
          </Step>

          <Step n={3} title={t.s3} label={t.step}>
            <div className="cafe-switches">
              {Object.entries(t.opts).map(([key, [label, help]]) => (
                <SwitchTile key={key} icon={key} checked={Boolean(prefs[key])} onChange={(v) => update(key, v)} label={label} help={help} on={t.on} off={t.off} />
              ))}
            </div>
            <p className="cafe-note">{t.soundHelp}</p>
          </Step>

          <Step n={4} title={t.s4} label={t.step}>
            <div className="cafe-tiles cafe-tiles--3">
              {Object.entries(t.when).map(([key, [label, help]]) => (
                <ChoiceTile key={key} name="when" value={key} current={prefs.when} onChange={(v) => update('when', v)} art={<span className="cafe-when-icon"><OptionIcon name={key} /></span>} label={label} help={help} />
              ))}
            </div>
            <p className="cafe-note">{t.motionNote}</p>
          </Step>
        </div>

        <aside className="cafe__preview" aria-labelledby="cafe-preview-title">
          <h2 id="cafe-preview-title" className="cafe__preview-title">{t.preview}</h2>
          <div className="cafe-mock" aria-hidden="true" style={{ background: colors.card, color: colors.text }}>
            <p className="cafe-mock__title" style={{ color: colors.muted }}>{t.previewTitle}</p>
            <MachineArt theme={prefs.theme} drink={prefs.drink} steam={prefs.steam} beans={prefs.beans} uid="cafe-prev" />
            <p className="cafe-mock__msg">{t.previewMsg}</p>
            <span className="cafe-mock__btn" style={{ background: colors.button, color: colors.buttonText }}>{t.previewBtn}</span>
            {prefs.when === 'never' && <div className="cafe-mock__veil"><span>{t.previewBar}</span></div>}
          </div>
          <div className="cafe__actions">
            <button className="btn btn--memory" onClick={taste}>{t.taste}</button>
            <button className="btn btn--ghost" onClick={tasteWait}>{t.tasteWait}</button>
          </div>
          <p className="cafe-status" role="status" aria-live="polite">{status}</p>
          <button className="btn btn--ghost btn--small" onClick={() => { setPrefs({ ...DEFAULT_PREFS }); setStatus(t.saved); }}>{t.reset}</button>
        </aside>
      </div>

      <section className="section stack prose-block cafe__dev" aria-labelledby="cafe-dev">
        <h2 id="cafe-dev">{t.devTitle}</h2>
        <p>{t.devText}</p>
        <p><a href="/litha/index.html">{t.devLink}</a></p>
      </section>
    </div>
    </div>
  );
}
