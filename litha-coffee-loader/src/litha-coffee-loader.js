/*!
 * Litha Coffee Loader — « Faites couler le café, pas les performances ! »
 * Web Component sans dépendance : une machine Litha Espresso remplit un verre pendant vos chargements.
 * Licence MIT — Équipe ROVOXO (Nuit de l'Info 2026).
 */

const TAG = 'litha-coffee-loader';
const SVG_NS = 'http://www.w3.org/2000/svg';
const HAS_DOM = typeof window !== 'undefined' && typeof document !== 'undefined';
const BaseElement = HAS_DOM && typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

/* ------------------------------------------------------------------ Textes */
export const MESSAGES = {
  fr: {
    title: 'État en cours ({p}%)',
    titleIndeterminate: 'État en cours',
    titleDone: 'Café prêt (100%)',
    loading: ['Extraction en cours…', 'Mouture des grains…', 'Montée en pression…', 'Le café coule…'],
    humor: ['Mouture des octets…', 'Torréfaction du cache…', 'Le serveur prend un ristretto…', 'Détartrage des requêtes…', 'Pas de panique, ça infuse.', 'Café long, chargement court.'],
    done: 'Votre café est prêt !',
    error: 'Oups, la machine a toussé.',
    button: 'Déguster (Fermer)',
    buttonCountdown: 'Déguster (Fermer - {s}s)',
    closingIn: 'Fermeture dans {s} secondes',
    progressLabel: 'Progression de la préparation',
    indeterminateText: 'Préparation en cours',
    dialogLabel: 'Préparation du café'
  },
  en: {
    title: 'In progress ({p}%)',
    titleIndeterminate: 'In progress',
    titleDone: 'Coffee ready (100%)',
    loading: ['Extracting…', 'Grinding the beans…', 'Building up pressure…', 'Coffee is flowing…'],
    humor: ['Grinding the bytes…', 'Roasting the cache…', 'The server is having a ristretto…', 'Descaling the requests…', 'Don\'t panic, it\'s brewing.', 'Long coffee, short loading.'],
    done: 'Your coffee is ready!',
    error: 'Oops, the machine coughed.',
    button: 'Enjoy (Close)',
    buttonCountdown: 'Enjoy (Close - {s}s)',
    closingIn: 'Closing in {s} seconds',
    progressLabel: 'Brewing progress',
    indeterminateText: 'Brewing in progress',
    dialogLabel: 'Coffee brewing'
  }
};

/* ------------------------------------------------------------------ Boissons */
export const DRINKS = {
  espresso: { label: 'Espresso', max: 1, coffee: '#74401A', light: '#C4803E', crema: '#DCA765', foam: 0 },
  long: { label: 'Café long', max: 0.96, coffee: '#7E4A22', light: '#CC9050', crema: '#E0B47A', foam: 0 },
  cappuccino: { label: 'Cappuccino', max: 0.96, coffee: '#6B4026', light: '#A8693A', crema: '#EFE2CC', foam: 0.36 }
};

/* ------------------------------------------------------------------ Thème */
export const DEFAULT_THEME = {
  card: '#FAF7F2',
  text: '#2B2925',
  muted: '#6F6A62',
  machine: '#3B3C3A',
  machineShade: '#464745',
  outline: '#1D1D1B',
  accent: '#2F6B4A',
  button: '#557A65',
  buttonText: '#FFFFFF',
  metal: '#C9CDCC',
  backdrop: 'rgba(24, 21, 17, 0.55)'
};

export const DEFAULTS = {
  locale: 'fr',
  drink: 'espresso',
  theme: {},
  messages: {},
  humor: false,
  messageInterval: 2600,
  delay: 0,
  minVisible: 600,
  autoClose: true,
  autoCloseDelay: 1400,
  countdown: false, // affiche le compte à rebours de fermeture sur le bouton : « Déguster (Fermer - 3s) »
  closeOnEscape: true,
  closeOnBackdrop: false,
  lockScroll: true,
  sound: false,
  reducedMotion: 'auto', // 'auto' | 'reduce' | 'no-preference'
  effects: { steam: true, beans: false }
};

const clamp = (n) => Math.min(100, Math.max(0, Number.isFinite(+n) ? +n : 0));
const fmt = (s, p) => String(s).replace('{p}', String(Math.round(p)));

/* ------------------------------------------------------------------ Styles (Shadow DOM : isolés) */
const STYLES = `
:host { all: initial; position: fixed; inset: 0; z-index: var(--litha-z, 2147483000); display: none;
  --_card: var(--litha-card, #FAF7F2); --_text: var(--litha-text, #2B2925); --_muted: var(--litha-muted, #6F6A62);
  --_machine: var(--litha-machine, #3B3C3A); --_shade: var(--litha-machine-shade, #464745); --_outline: var(--litha-outline, #1D1D1B);
  --_accent: var(--litha-accent, #2F6B4A); --_button: var(--litha-button, #557A65); --_button-text: var(--litha-button-text, #FFFFFF);
  --_metal: var(--litha-metal, #C9CDCC); --_screen: var(--litha-screen, #FF4B33); --_backdrop: var(--litha-backdrop, rgba(24, 21, 17, .55));
  --_coffee: var(--litha-coffee, var(--_drink-coffee, #74401A)); --_crema: var(--litha-crema, var(--_drink-crema, #DCA765));
  --_coffee-light: var(--litha-coffee-light, var(--_drink-light, #C4803E)); }
:host([open]) { display: block; }
*, *::before, *::after { box-sizing: border-box; }
.backdrop { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px;
  background: var(--_backdrop); backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
  opacity: 0; transition: opacity .25s ease; font-family: var(--litha-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); }
:host([data-visible]) .backdrop { opacity: 1; }
.card { width: min(370px, 100%); max-height: calc(100vh - 32px); overflow: auto; display: flex; flex-direction: column; align-items: center; gap: 10px;
  padding: 20px 22px 22px; background: var(--_card); color: var(--_text); border-radius: 22px;
  box-shadow: 0 18px 50px rgba(0,0,0,.28), 0 0 0 1px rgba(0,0,0,.06); transform: translateY(12px) scale(.98); transition: transform .3s cubic-bezier(.2,.7,.2,1); }
:host([data-visible]) .card { transform: none; }
.card:focus { outline: none; }
.card:focus-visible { outline: none; }
.title { margin: 0; font-size: 15px; font-weight: 500; letter-spacing: .05em; text-transform: uppercase; color: var(--_muted); text-align: center; }
svg { width: 108%; margin: 0 -4%; height: auto; max-height: min(56vh, 420px); display: block; overflow: visible; }
.message { margin: 4px 0 8px; font-size: 22px; font-weight: 600; line-height: 1.25; text-align: center; min-height: 1.25em; }
.btn { width: 100%; min-height: 50px; border: 0; border-radius: 12px; cursor: pointer; font: inherit; font-size: 17px;
  background: var(--_button); color: var(--_button-text); font-weight: 500; transition: filter .15s ease, transform .1s ease; }
.btn:hover { filter: brightness(.92); }
.btn:active { transform: translateY(1px); }
.btn:focus-visible { outline: 3px solid var(--_accent); outline-offset: 3px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Machine */
.liquid { transition: transform .45s linear; }
.indeterminate .liquid { animation: litha-fill 3.2s ease-in-out infinite alternate; }
@keyframes litha-fill { from { transform: translateY(66px); } to { transform: translateY(20px); } }
.stream { stroke-dasharray: 16 5; opacity: .9; animation: litha-pour .45s linear infinite; }
@keyframes litha-pour { to { stroke-dashoffset: -21; } }
.done .stream, .idle .stream { opacity: 0; transition: opacity .3s; }
.steam path { opacity: 0; animation: litha-steam 2.8s ease-in-out infinite; }
.steam path:nth-child(2) { animation-delay: .9s; }
.steam path:nth-child(3) { animation-delay: 1.8s; }
@keyframes litha-steam { 0% { opacity: 0; transform: translateY(8px); } 35% { opacity: .75; } 100% { opacity: 0; transform: translateY(-16px); } }
.bean { animation: litha-bean 2.6s ease-in infinite; opacity: 0; }
.bean:nth-of-type(2) { animation-delay: .8s; } .bean:nth-of-type(3) { animation-delay: 1.6s; }
@keyframes litha-bean { 0% { opacity: 0; transform: translateY(-14px) rotate(0); } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(14px) rotate(160deg); } }
.done .bean { display: none; }
.led { animation: litha-led 1.2s ease-in-out infinite; }
.done .led { animation: none; fill: #7BD389; }
@keyframes litha-led { 50% { opacity: .35; } }
.lcd .seg, .lcd .pctsign > * { fill: var(--_screen); }
.lcd .seg { opacity: .08; }
.lcd .seg.on { opacity: 1; }
.lcd { filter: drop-shadow(0 0 2.5px var(--_screen)); }
.indeterminate .lcd .seg.on { animation: litha-led 1.1s ease-in-out infinite; }
.pct { font: 600 17px/1 system-ui, -apple-system, "Segoe UI", sans-serif; fill: #fff; paint-order: stroke; stroke: rgba(40,22,10,.7); stroke-width: 3.5px; stroke-linejoin: round; }
.badge-text { font: italic 700 16px 'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', Georgia, cursive; fill: var(--_accent); }
.badge-sub { font: 700 6.4px system-ui, sans-serif; letter-spacing: .14em; fill: #FFFFFF; }
.transform-bean, .steam path { transform-box: fill-box; transform-origin: center; }

/* Mouvement réduit : plus aucune animation, uniquement des changements d'état */
.rm .liquid, .rm .card { transition: none !important; }
.rm .stream, .rm .steam path, .rm .bean, .rm .lcd .seg { animation: none !important; }
/* Onglet caché : toutes les animations sont mises en pause (aucun calcul inutile) */
.paused *, .paused { animation-play-state: paused !important; }
.rm .steam path { opacity: .45; }
.rm .bean { display: none; }
.rm .stream { stroke-dasharray: none; }
.rm.indeterminate .liquid { animation: none !important; transform: translateY(44px); }

@media (max-height: 560px) { svg { max-height: 40vh; } .message { font-size: 17px; } }
@media (forced-colors: active) { .card { border: 2px solid CanvasText; } .btn { border: 2px solid ButtonText; } }
`;


/* ------------------------------------------------------------------ Afficheur 7 segments (style radio-réveil)
 * Dessiné en SVG : aucune police à télécharger, donc aucun ralentissement à l'ouverture. */
const DIGIT_W = 17;
const DIGIT_H = 32;
const SEG_T = 3.6;
const DIGITS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
function segPolys(x, y) {
  const w = DIGIT_W, h = DIGIT_H, t = SEG_T, m = h / 2, k = t / 2;
  const hz = (y0) => `${x + k + 1},${y0} ${x + t + 1},${y0 - k} ${x + w - t - 1},${y0 - k} ${x + w - k - 1},${y0} ${x + w - t - 1},${y0 + k} ${x + t + 1},${y0 + k}`;
  const vt = (x0, y1, y2) => `${x0},${y1 + k + 1} ${x0 + k},${y1 + t + 1} ${x0 + k},${y2 - t - 1} ${x0},${y2 - k - 1} ${x0 - k},${y2 - t - 1} ${x0 - k},${y1 + t + 1}`;
  return { a: hz(y + k), g: hz(y + m), d: hz(y + h - k), f: vt(x + k, y, y + m), b: vt(x + w - k, y, y + m), e: vt(x + k, y + m, y + h), c: vt(x + w - k, y + m, y + h) };
}
function lcdSVG() {
  // 3 chiffres + « % », centrés dans l'écran de la machine (x 127 → 239, y 97 → 153), légèrement penchés comme un réveil
  const gap = 5, pctW = 15;
  const total = 3 * DIGIT_W + 2 * gap + gap + pctW;
  const x0 = 127 + (112 - total) / 2;
  const y0 = 97 + (56 - DIGIT_H) / 2;
  let out = '';
  for (let i = 0; i < 3; i++) {
    const polys = segPolys(x0 + i * (DIGIT_W + gap), y0);
    out += `<g class="digit">` + Object.entries(polys).map(([n, pts]) => `<polygon class="seg" data-s="${n}" points="${pts}"/>`).join('') + '</g>';
  }
  const px = x0 + 3 * (DIGIT_W + gap);
  out += `<g class="pctsign"><rect x="${px}" y="${y0 + 3}" width="5" height="5" rx="1"/><rect x="${px + pctW - 5}" y="${y0 + DIGIT_H - 8}" width="5" height="5" rx="1"/><polygon points="${px + pctW - 3},${y0 + 1} ${px + pctW},${y0 + 3} ${px + 3},${y0 + DIGIT_H - 1} ${px},${y0 + DIGIT_H - 3}"/></g>`;
  return `<g class="lcd" transform="skewX(-6) translate(${(y0 + DIGIT_H / 2) * 0.105} 0)">${out}</g>`;
}

/* ------------------------------------------------------------------ Dessin SVG de la machine */
const GLASS = 'M134 318 H233 L219 402 Q217 410 209 410 H158 Q150 410 148 402 Z';
const GLASS_H = 88; // hauteur intérieure du verre (unités SVG)
/*
 * Dessin fidèle au visuel de référence : machine automatique anthracite à capot surélevé,
 * écran noir, molette, badge Litha, double bec chromé, vapeur, verre et grand égouttoir argenté.
 * Coordonnées exprimées dans le repère du visuel (viewBox décalée).
 */
function machineSVG(uid) {
  const g = (n) => `${uid}-${n}`;
  return `
<svg viewBox="12 70 342 364" role="img" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${g('glass')}"><path d="${GLASS}"/></clipPath>
    <linearGradient id="${g('body')}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#4C4D4A"/><stop offset=".12" stop-color="var(--_machine)"/>
      <stop offset=".88" stop-color="var(--_machine)"/><stop offset="1" stop-color="#51524F"/>
    </linearGradient>
    <linearGradient id="${g('hood')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#4A4B48"/><stop offset="1" stop-color="var(--_machine)"/>
    </linearGradient>
    <linearGradient id="${g('recess')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#262725"/><stop offset="1" stop-color="#323331"/>
    </linearGradient>
    <linearGradient id="${g('chrome')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#F4F5F5"/><stop offset=".5" stop-color="#BFC3C3"/><stop offset="1" stop-color="#8E9392"/>
    </linearGradient>
    <linearGradient id="${g('tray')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#E9EBEB"/><stop offset="1" stop-color="var(--_metal)"/>
    </linearGradient>
    <linearGradient id="${g('trayFront')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#B4B8B8"/><stop offset="1" stop-color="#7E8382"/>
    </linearGradient>
    <linearGradient id="${g('coffee')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="var(--_coffee-light)"/><stop offset="1" stop-color="var(--_coffee)"/>
    </linearGradient>
    <linearGradient id="${g('glassShine')}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="rgba(255,255,255,.28)"/><stop offset=".5" stop-color="rgba(255,255,255,.06)"/><stop offset="1" stop-color="rgba(255,255,255,.2)"/>
    </linearGradient>
  </defs>

  <g class="beans" aria-hidden="true">
    <ellipse class="bean transform-bean" cx="150" cy="74" rx="5" ry="3.4" fill="#5b3620"/>
    <ellipse class="bean transform-bean" cx="215" cy="70" rx="5" ry="3.4" fill="#6b4026"/>
    <ellipse class="bean transform-bean" cx="183" cy="66" rx="5" ry="3.4" fill="#4a2a17"/>
  </g>

  <!-- Corps : épaules larges, flancs légèrement évasés -->
  <path d="M62 116 H304 Q334 116 337 148 L344 402 H22 L29 148 Q32 116 62 116 Z"
        fill="url(#${g('body')})" stroke="var(--_outline)" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M44 150 Q46 132 62 130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-linecap="round"/>
  <path d="M322 150 Q320 132 304 130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-linecap="round"/>

  <!-- Capot surélevé avec l'écran -->
  <path d="M96 176 V100 Q96 80 116 80 H250 Q270 80 270 100 V176 Z"
        fill="url(#${g('hood')})" stroke="var(--_outline)" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="103" y="90" width="9" height="34" rx="3" fill="#232422"/>
  <rect x="254" y="90" width="9" height="34" rx="3" fill="#232422"/>
  <rect x="120" y="90" width="126" height="70" rx="7" fill="#141514" stroke="#0B0B0B" stroke-width="2"/>
  <rect x="127" y="97" width="112" height="56" rx="4" fill="#1C1E1D"/>
  ${lcdSVG()}

  <!-- Molette -->
  <circle cx="301" cy="150" r="14" fill="#2B2C2A" stroke="var(--_outline)" stroke-width="3"/>
  <circle cx="301" cy="150" r="8.5" fill="#3A3B39" stroke="#1E1F1D" stroke-width="2"/>
  <line x1="301" y1="150" x2="301" y2="141" stroke="#9A9F9D" stroke-width="2.4" stroke-linecap="round"/>

  <!-- Colonne centrale -->
  <path d="M146 176 H221 V248 Q221 256 213 256 H154 Q146 256 146 248 Z" fill="#323331"/>

  <!-- Niche derrière le verre -->
  <path d="M76 402 V266 Q76 250 92 250 H274 Q290 250 290 266 V402 Z" fill="url(#${g('recess')})" stroke="#1E1F1D" stroke-width="2"/>

  <!-- Badge Litha -->
  <rect x="151" y="168" width="65" height="72" rx="15" fill="#2C2D2B" stroke="var(--_outline)" stroke-width="3"/>
  <circle cx="183.5" cy="202" r="27" fill="#FFFFFF"/>
  <circle cx="183.5" cy="202" r="24" fill="none" stroke="var(--_accent)" stroke-width="2.2"/>
  <text x="182" y="203" text-anchor="middle" class="badge-text">Litha</text>
  <rect x="160" y="211" width="47" height="10" rx="2" fill="var(--_accent)"/>
  <text x="183.5" y="218.6" text-anchor="middle" class="badge-sub">ESPRESSO</text>

  <!-- Double bec chromé -->
  <rect x="172" y="240" width="23" height="18" rx="3" fill="#262725" stroke="var(--_outline)" stroke-width="2"/>
  <rect x="158" y="256" width="51" height="10" rx="4" fill="url(#${g('chrome')})" stroke="var(--_outline)" stroke-width="2"/>
  <path d="M164 264 V284 Q164 288 168 288 H170 Q174 288 174 284 V264" fill="url(#${g('chrome')})" stroke="var(--_outline)" stroke-width="2"/>
  <path d="M193 264 V284 Q193 288 197 288 H199 Q203 288 203 284 V264" fill="url(#${g('chrome')})" stroke="var(--_outline)" stroke-width="2"/>

  <!-- Grand égouttoir argenté -->
  <path d="M30 400 H336 Q350 400 350 412 V416 H16 V412 Q16 400 30 400 Z" fill="url(#${g('tray')})" stroke="var(--_outline)" stroke-width="3" stroke-linejoin="round"/>
  <rect x="44" y="402" width="278" height="9" rx="2" fill="#2A2B29"/>
  <g stroke="#555856" stroke-width="2">
    ${Array.from({ length: 22 }, (_, i) => `<line x1="${52 + i * 12.4}" y1="403" x2="${52 + i * 12.4}" y2="410"/>`).join('')}
  </g>
  <path d="M16 416 H350 V422 Q350 430 342 430 H24 Q16 430 16 422 Z" fill="url(#${g('trayFront')})" stroke="var(--_outline)" stroke-width="3" stroke-linejoin="round"/>
  <!-- Écoulement du café -->
  <g class="streams">
    <line class="stream" x1="169" y1="290" x2="169" y2="398" stroke="var(--_coffee)" stroke-width="2.6" stroke-linecap="round"/>
    <line class="stream" x1="198" y1="290" x2="198" y2="398" stroke="var(--_coffee)" stroke-width="2.6" stroke-linecap="round"/>
  </g>

  <!-- Vapeur -->
  <g class="steam" fill="none" stroke="#E2DED7" stroke-width="5" stroke-linecap="round">
    <path d="M140 316 c-10 -10 10 -18 0 -30 c-8 -10 6 -15 0 -26"/>
    <path d="M228 316 c10 -10 -10 -18 0 -30 c8 -10 -6 -15 0 -26"/>
    <path d="M150 300 c-7 -8 7 -12 0 -22"/>
  </g>

  <!-- Verre et café -->
  <g clip-path="url(#${g('glass')})">
    <rect x="128" y="312" width="112" height="104" fill="url(#${g('glassShine')})"/>
    <g class="liquid" style="transform: translateY(${GLASS_H}px)">
      <rect class="coffee" x="128" y="320" width="112" height="96" fill="url(#${g('coffee')})"/>
      <rect class="foam" x="128" y="320" width="112" height="0" fill="#F1E6D2"/>
      <rect class="crema" x="128" y="320" width="112" height="7" fill="var(--_crema)"/>
    </g>
  </g>
  <path d="${GLASS}" fill="none" stroke="#F2F3F2" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M150 404 H217" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/>
  <path d="M142 326 L151 396" stroke="rgba(255,255,255,.6)" stroke-width="3.5" stroke-linecap="round"/>
  <text class="pct" x="183.5" y="374" text-anchor="middle"></text>

</svg>`;
}

/* ------------------------------------------------------------------ Son (WebAudio, désactivé par défaut) */
class CoffeeSound {
  constructor() { this.ctx = null; this.noise = null; }
  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  pour() {
    const ctx = this._ctx();
    if (!ctx || this.noise) return;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; } // bruit brun
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.4);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    this.noise = { src, gain };
  }
  stopPour() {
    if (!this.noise || !this.ctx) return;
    const { src, gain } = this.noise;
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.25);
    setTimeout(() => { try { src.stop(); } catch { /* déjà arrêté */ } }, 300);
    this.noise = null;
  }
  ding() {
    const ctx = this._ctx();
    if (!ctx) return;
    [880, 1318].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.16;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.4);
    });
  }
}

/* ------------------------------------------------------------------ Composant */
let uidCounter = 0;

export class LithaCoffeeLoader extends BaseElement {
  constructor() {
    super();
    this._opts = { ...DEFAULTS, effects: { ...DEFAULTS.effects } };
    this._state = 'idle'; // idle | pending | loading | done | closing
    this._mode = 'indeterminate';
    this._progress = 0;
    this._timers = {};
    this._msgIndex = 0;
    this._shownAt = 0;
    this._lastAnnounced = -1;
    this._sound = null;
    this._built = false;
    this._uid = `litha${++uidCounter}`;
    this._onKey = this._onKey.bind(this);
    this._onVisibility = this._onVisibility.bind(this);
  }

  /** Définit l'élément personnalisé (appelé automatiquement à l'import). */
  static define(tag = TAG) {
    if (HAS_DOM && window.customElements && !window.customElements.get(tag)) window.customElements.define(tag, this);
  }

  connectedCallback() { this._build(); }

  /** Retiré du DOM : on coupe minuteries, écouteurs et son (aucune fuite). */
  disconnectedCallback() {
    for (const name of Object.keys(this._timers)) this._clearTimer(name);
    if (HAS_DOM) {
      document.removeEventListener('keydown', this._onKey, true);
      document.removeEventListener('visibilitychange', this._onVisibility);
    }
    if (this._sound) this._sound.stopPour();
    if (this._prevOverflow !== undefined) { document.documentElement.style.overflow = this._prevOverflow; this._prevOverflow = undefined; }
    if (this._state !== 'idle') { this._state = 'idle'; this.removeAttribute('open'); this.removeAttribute('data-visible'); }
  }

  /* ---------- API publique ---------- */

  /** Met à jour les options (fusion). Renvoie l'instance. */
  configure(options = {}) {
    const { theme, messages, effects, ...rest } = options;
    Object.assign(this._opts, rest);
    if (theme) this._opts.theme = { ...this._opts.theme, ...theme };
    if (messages) this._opts.messages = { ...this._opts.messages, ...messages };
    if (effects) this._opts.effects = { ...this._opts.effects, ...effects };
    if (this._built) this._applyOptions();
    return this;
  }

  /** Lance le loader. mode : 'indeterminate' (défaut) ou 'determinate' ; progress : valeur initiale. */
  start({ mode, progress, message, drink } = {}) {
    this._build();
    if (drink) this.configure({ drink });
    this._clearTimer('close');
    this._clearTimer('autoClose');
    this._clearTimer('countdown');
    if (this._built) this._els.button.textContent = this._t('button');
    this._mode = mode === 'determinate' || progress !== undefined ? 'determinate' : 'indeterminate';
    this._progress = clamp(progress ?? 0);
    this._customMessage = message || null;
    this._lastAnnounced = -1;
    if (this._state === 'loading') { this._render(); return this; } // déjà visible : on continue
    this._state = 'pending';
    const reveal = () => {
      if (this._state !== 'pending') return;
      this._state = 'loading';
      this._open();
    };
    if (this._opts.delay > 0) this._timers.delay = setTimeout(reveal, this._opts.delay);
    else reveal();
    return this;
  }

  /** Progression réelle 0..100 (bascule en mode déterminé). */
  setProgress(value) {
    this._mode = 'determinate';
    this._progress = clamp(value);
    if (this._state === 'loading') {
      this._render();
      this._emit('litha-progress', { progress: this._progress });
      this._announceProgress();
    }
    return this;
  }

  /** Change le message affiché (désactive la rotation jusqu'au prochain start). */
  setMessage(text) {
    this._customMessage = text;
    if (this._built) this._els.message.textContent = text;
    return this;
  }

  setDrink(drink) { return this.configure({ drink }); }
  setTheme(theme) { return this.configure({ theme }); }
  setSound(enabled) {
    this._opts.sound = Boolean(enabled);
    if (!enabled && this._sound) this._sound.stopPour();
    if (enabled && this._state === 'loading') this._soundOn();
    return this;
  }

  /** Termine : remplit à 100 %, affiche « café prêt », puis ferme (si autoClose). success:false → message d'erreur. */
  stop({ success = true, message } = {}) {
    if (this._state === 'pending') { // chargement plus court que le délai : rien ne s'affiche
      this._clearTimer('delay');
      this._state = 'idle';
      return this;
    }
    if (this._state !== 'loading') return this;
    this._state = 'done';
    this._mode = 'determinate';
    this._progress = success ? 100 : this._progress;
    this._doneMessage = message || (success ? this._t('done') : this._t('error'));
    this._clearTimer('rotate');
    this._render();
    if (this._sound) { this._sound.stopPour(); if (success && this._opts.sound) this._sound.ding(); }
    this._announce(this._doneMessage);
    this._emit('litha-done', { success });
    if (this._opts.autoClose) {
      const visibleFor = Date.now() - this._shownAt;
      const wait = Math.max(this._opts.autoCloseDelay, this._opts.minVisible - visibleFor);
      this._timers.autoClose = setTimeout(() => this.close(), wait);
      if (this._opts.countdown) this._startCountdown(wait);
    }
    return this;
  }

  /** Ferme immédiatement la modale. */
  close() {
    if (this._state === 'idle') return this;
    this._clearTimer('countdown');
    this._clearTimer('delay');
    this._clearTimer('rotate');
    this._clearTimer('autoClose');
    if (this._sound) this._sound.stopPour();
    const wasOpen = this.hasAttribute('open');
    this._state = 'idle';
    this.removeAttribute('data-visible');
    const finish = () => {
      this.removeAttribute('open');
      document.removeEventListener('keydown', this._onKey, true);
      document.removeEventListener('visibilitychange', this._onVisibility);
      if (this._opts.lockScroll && this._prevOverflow !== undefined) {
        document.documentElement.style.overflow = this._prevOverflow;
        this._prevOverflow = undefined;
      }
      if (this._returnFocus && typeof this._returnFocus.focus === 'function' && document.contains(this._returnFocus)) {
        this._returnFocus.focus({ preventScroll: true });
      }
      this._returnFocus = null;
    };
    if (wasOpen && !this._reduced()) this._timers.close = setTimeout(finish, 250);
    else finish();
    if (wasOpen) this._emit('litha-close', {});
    return this;
  }

  /** Affiche le loader pendant une promesse (progression réelle si onProgress est utilisé). */
  async track(promiseOrFn, options = {}) {
    this.start(options);
    try {
      const result = typeof promiseOrFn === 'function' ? await promiseOrFn((p) => this.setProgress(p)) : await promiseOrFn;
      this.stop({ success: true });
      return result;
    } catch (err) {
      this.stop({ success: false });
      throw err;
    }
  }

  /** Alias pratiques (compatibles avec les « bridges » show/hide). */
  show(opts) { return this.start(opts); }
  hide(opts) { return this.stop(opts); }

  destroy() { this.close(); this.remove(); }

  get isOpen() { return this.hasAttribute('open'); }
  get progress() { return this._progress; }
  get mode() { return this._mode; }
  get state() { return this._state; }
  get options() { return { ...this._opts }; }

  /* ---------- Interne ---------- */

  _t(key) {
    const loc = MESSAGES[this._opts.locale] || MESSAGES.fr;
    return this._opts.messages[key] ?? loc[key];
  }

  _reduced() {
    const o = this._opts.reducedMotion;
    if (o === 'reduce') return true;
    if (o === 'no-preference') return false;
    return HAS_DOM && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _build() {
    if (this._built || !HAS_DOM) return;
    this._built = true;
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLES;
    const id = this._uid;
    const wrap = document.createElement('div');
    wrap.className = 'backdrop';
    wrap.setAttribute('part', 'backdrop');
    wrap.innerHTML = `
      <div class="card" part="card" tabindex="-1" role="dialog" aria-modal="true" aria-describedby="${id}-title ${id}-msg">
        <p class="title" id="${id}-title" part="title"></p>
        <div class="machine" part="machine"
             role="progressbar" aria-valuemin="0" aria-valuemax="100">${machineSVG(id)}</div>
        <p class="message" id="${id}-msg" part="message"></p>
        <button type="button" class="btn" part="button"></button>
        <p class="sr" role="status" aria-live="polite"></p>
      </div>`;
    root.append(style, wrap);
    const q = (s) => wrap.querySelector(s);
    this._els = {
      backdrop: wrap, card: q('.card'), title: q('.title'), machine: q('.machine'), svg: q('svg'),
      liquid: q('.liquid'), digits: [...wrap.querySelectorAll('.lcd .digit')], foam: q('.foam'), coffee: q('.coffee'), crema: q('.crema'), pct: q('.pct'),
      message: q('.message'), button: q('.btn'), status: q('[role=status]'), steam: q('.steam'), beans: q('.beans')
    };
    this._els.button.addEventListener('click', () => this.close());
    wrap.addEventListener('click', (e) => { if (e.target === wrap && this._opts.closeOnBackdrop) this.close(); });
    this._applyOptions();
  }

  _applyOptions() {
    const o = this._opts;
    const drink = DRINKS[o.drink] || DRINKS.espresso;
    // Couleurs de la boisson (internes) ; les clés de thème fournies passent en variables CSS publiques --litha-*.
    // Sans option, les variables --litha-* définies par la page (CSS) s'appliquent, sinon les valeurs par défaut.
    this.style.setProperty('--_drink-coffee', drink.coffee);
    this.style.setProperty('--_drink-crema', drink.crema);
    this.style.setProperty('--_drink-light', drink.light);
    for (const [key, value] of Object.entries(o.theme || {})) {
      if (value) this.style.setProperty(`--litha-${key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`, value);
    }
    this._els.button.textContent = this._t('button');
    this._els.steam.style.display = o.effects.steam === false ? 'none' : '';
    this._els.beans.style.display = o.effects.beans === false ? 'none' : '';
    this._els.machine.setAttribute('aria-label', this._t('progressLabel'));
    this._els.card.setAttribute('aria-label', this._t('dialogLabel'));
    this._els.card.setAttribute('lang', o.locale === 'en' ? 'en' : 'fr');
    if (this._state === 'loading' || this._state === 'done') this._render();
  }

  _open() {
    const { body } = document;
    if (!this.isConnected) body.appendChild(this);
    if (document.activeElement !== this) this._returnFocus = document.activeElement;
    if (this._opts.lockScroll && this._prevOverflow === undefined) {
      this._prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
    this.setAttribute('open', '');
    this._shownAt = Date.now();
    this._msgIndex = 0;
    this._render();
    // forcer un rendu avant la transition d'apparition
    void this._els.card.offsetWidth;
    this.setAttribute('data-visible', '');
    document.addEventListener('keydown', this._onKey, true);
    document.addEventListener('visibilitychange', this._onVisibility);
    this._onVisibility();
    setTimeout(() => this._els.card.focus({ preventScroll: true }), 30);
    this._announce(this._mode === 'determinate' ? fmt(this._t('title'), this._progress) : this._t('indeterminateText'));
    this._startRotation();
    this._soundOn();
    this._emit('litha-start', { mode: this._mode });
  }

  _soundOn() {
    if (!this._opts.sound) return;
    if (!this._sound) this._sound = new CoffeeSound();
    this._sound.pour();
  }

  _messages() {
    const base = this._t('loading');
    const humor = this._opts.humor ? this._t('humor') : [];
    const list = [...(Array.isArray(base) ? base : [base]), ...humor];
    return list.length ? list : [''];
  }

  _startRotation() {
    this._clearTimer('rotate');
    if (this._opts.messageInterval > 0) {
      this._timers.rotate = setInterval(() => {
        if (this._state !== 'loading' || this._customMessage || document.visibilityState === 'hidden') return;
        this._msgIndex++;
        this._els.message.textContent = this._messages()[this._msgIndex % this._messages().length];
      }, this._opts.messageInterval);
    }
  }

  _render() {
    if (!this._built) return;
    const e = this._els;
    const reduced = this._reduced();
    const done = this._state === 'done';
    const indeterminate = this._mode === 'indeterminate' && !done;
    const drink = DRINKS[this._opts.drink] || DRINKS.espresso;
    e.svg.setAttribute('class', [indeterminate ? 'indeterminate' : '', done ? 'done' : '', reduced ? 'rm' : ''].join(' ').trim());
    e.card.classList.toggle('rm', reduced);

    // Titre + pourcentage
    e.title.textContent = done && this._progress >= 100 ? this._t('titleDone') : indeterminate ? this._t('titleIndeterminate') : fmt(this._t('title'), this._progress);
    e.pct.textContent = indeterminate ? '…' : `${Math.round(this._progress)}%`;
    this._renderLcd(indeterminate ? '---' : String(Math.round(this._progress)).padStart(3, ' '));

    // Niveau du liquide (déplacement vertical, 62 px = verre vide)
    if (!indeterminate) {
      const level = (this._progress / 100) * drink.max;
      e.liquid.style.transform = `translateY(${(GLASS_H * (1 - level)).toFixed(1)}px)`;
      // Mousse proportionnelle au niveau : le café reste dessous, la mousse au-dessus
      e.foam.setAttribute('height', String(Math.round(GLASS_H * level * drink.foam)));
      e.liquid.style.animation = '';
    } else {
      e.liquid.style.transform = '';
      e.foam.setAttribute('height', String(Math.round(GLASS_H * 0.5 * drink.foam)));
    }

    // Accessibilité de la barre de progression
    if (indeterminate) {
      e.machine.removeAttribute('aria-valuenow');
      e.machine.setAttribute('aria-valuetext', this._t('indeterminateText'));
      e.machine.setAttribute('aria-busy', 'true');
    } else {
      e.machine.setAttribute('aria-valuenow', String(Math.round(this._progress)));
      e.machine.setAttribute('aria-valuetext', `${Math.round(this._progress)} %`);
      e.machine.setAttribute('aria-busy', done ? 'false' : 'true');
    }

    // Message
    e.message.textContent = done ? this._doneMessage : this._customMessage || this._messages()[this._msgIndex % this._messages().length];
  }

  /** Compte à rebours visible sur le bouton (« Déguster (Fermer - 3s) »), annoncé une seule fois. */
  _startCountdown(ms) {
    let left = Math.max(1, Math.ceil(ms / 1000));
    const paint = () => { this._els.button.textContent = this._t('buttonCountdown').replace('{s}', String(left)); };
    paint();
    this._announce(this._t('closingIn').replace('{s}', String(left)));
    this._clearTimer('countdown');
    this._timers.countdown = setInterval(() => {
      left -= 1;
      if (left <= 0) { this._clearTimer('countdown'); return; }
      paint();
    }, 1000);
  }

  /** Annonce les paliers 25/50/75 % aux lecteurs d'écran (pas chaque pourcent). */
  _announceProgress() {
    const step = Math.floor(this._progress / 25) * 25;
    if (step > 0 && step < 100 && step !== this._lastAnnounced) {
      this._lastAnnounced = step;
      this._announce(fmt(this._t('title'), step));
    }
  }

  /** Afficheur 7 segments : n'écrit dans le DOM que si la valeur affichée change. */
  _renderLcd(text) {
    if (this._lcdText === text) return;
    this._lcdText = text;
    this._els.digits.forEach((g, i) => {
      const on = DIGITS[text[i]] || '';
      g.querySelectorAll('.seg').forEach((seg) => seg.classList.toggle('on', on.includes(seg.dataset.s)));
    });
  }

  _announce(text) {
    if (!this._built) return;
    this._els.status.textContent = '';
    setTimeout(() => { if (this._els) this._els.status.textContent = text; }, 50);
  }

  /** Onglet caché : animations en pause et rotation des messages suspendue ; reprise au retour. */
  _onVisibility() {
    if (!this._built) return;
    const hidden = document.visibilityState === 'hidden';
    this._els.backdrop.classList.toggle('paused', hidden);
    this._paused = hidden;
    // le son s'arrête aussi quand l'onglet est caché, et reprend au retour
    if (this._sound) {
      if (hidden) this._sound.stopPour();
      else if (this._opts.sound && this._state === 'loading') this._sound.pour();
    }
  }

  _onKey(e) {
    if (!this.isOpen) return;
    if (e.key === 'Escape' && this._opts.closeOnEscape) { e.stopPropagation(); this.close(); return; }
    if (e.key === 'Tab') { e.preventDefault(); this._els.button.focus(); } // piège du focus : un seul élément focusable
  }

  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  _clearTimer(name) {
    if (this._timers[name]) {
      clearTimeout(this._timers[name]);
      clearInterval(this._timers[name]);
      delete this._timers[name];
    }
  }
}

LithaCoffeeLoader.define();

/**
 * Crée (ou réutilise) un loader attaché à document.body.
 * @param {object} options voir DEFAULTS
 */
export function createLithaLoader(options = {}) {
  if (!HAS_DOM) throw new Error('litha-coffee-loader : un navigateur (DOM) est nécessaire.');
  LithaCoffeeLoader.define();
  const el = document.createElement(TAG);
  el.configure(options);
  document.body.appendChild(el);
  return el;
}

export default createLithaLoader;
