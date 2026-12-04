// Moteur du casino : probabilités exactes, données d'archives, IA croupière et synthé Web Audio.
import { ct } from './i18n.js';

// Les salles reprennent l'ordre, les icônes (composant <Icon/>) et les accents (tokens --hall-*) du site.
export const MUSEUM_HALLS = [
  { id: 'sante', label: 'Santé', labelEn: 'Health', icon: 'heart', accent: '--hall-sante', era: '2006-2026' },
  { id: 'energie', label: 'Énergie', labelEn: 'Energy', icon: 'sun', accent: '--hall-energie', era: '2027-2046' },
  { id: 'numerique', label: 'Numérique', labelEn: 'Digital', icon: 'chip', accent: '--hall-numerique', era: '2006-2026' },
  { id: 'espace', label: 'Espace', labelEn: 'Space', icon: 'rocket', accent: '--hall-espace', era: '2027-2046' },
  { id: 'collectifs', label: 'Collectifs', labelEn: 'Communities', icon: 'hands', accent: '--hall-collectifs', era: '2006-2026' },
  { id: 'insolite', label: 'Insolite', labelEn: 'Oddities', icon: 'spark', accent: '--hall-insolite', era: '2027-2046' },
];

/** Nom de salle dans la langue du site. */
export const hallLabel = (hall, lang = 'fr') => (hall ? (lang === 'en' ? hall.labelEn : hall.label) : '');

const ARCHIVE_CARDS = [
  { rank: '2', value: 2, title: 'Micro-algues urbaines (2014)', titleEn: 'Urban micro-algae (2014)', hall: 'energie' },
  { rank: '3', value: 3, title: 'Imprimante 3D open source (2009)', titleEn: 'Open-source 3D printer (2009)', hall: 'numerique' },
  { rank: '4', value: 4, title: 'Ferme verticale autonome (2022)', titleEn: 'Self-running vertical farm (2022)', hall: 'collectifs' },
  { rank: '5', value: 5, title: 'Exosquelette léger de rééducation (2025)', titleEn: 'Lightweight rehab exoskeleton (2025)', hall: 'sante' },
  { rank: '6', value: 6, title: 'Voile solaire de démonstration (2019)', titleEn: 'Demonstration solar sail (2019)', hall: 'espace' },
  { rank: '7', value: 7, title: 'Traducteur bioacoustique des cétacés (2031)', titleEn: 'Whale bioacoustic translator (2031)', hall: 'insolite' },
  { rank: '8', value: 8, title: 'Batterie sodium-ion haute densité (2028)', titleEn: 'High-density sodium-ion battery (2028)', hall: 'energie' },
  { rank: '9', value: 9, title: 'Vaccin ARNm personnalisé (2033)', titleEn: 'Personalised mRNA vaccine (2033)', hall: 'sante' },
  { rank: '10', value: 10, title: 'Réseau quantique citoyen (2038)', titleEn: 'Citizen quantum network (2038)', hall: 'numerique' },
  { rank: 'V', value: 10, title: 'Ascenseur orbital lunaire (2041)', titleEn: 'Lunar orbital elevator (2041)', hall: 'espace' },
  { rank: 'D', value: 10, title: 'Pacte mondial de régénération des océans (2039)', titleEn: 'Global ocean regeneration pact (2039)', hall: 'collectifs' },
  { rank: 'R', value: 10, title: 'Fusion nucléaire compacte (2044)', titleEn: 'Compact nuclear fusion (2044)', hall: 'energie' },
  { rank: 'A', value: 11, title: 'Singularité éthique de 2046', titleEn: 'The ethical Singularity of 2046', hall: 'insolite' },
];

/** Rangs des cartes liées à une salle (V/D/R/A traduits en J/Q/K/A en anglais). */
export function cardsOfHall(hallId, lang = 'fr') {
  const en = { V: 'J', D: 'Q', R: 'K', A: 'A' };
  return ARCHIVE_CARDS.filter((c) => c.hall === hallId).map((c) => (lang === 'en' && en[c.rank]) || c.rank).join(', ');
}

export function createShuffledDeck() {
  const suits = ['♠', '♥', '♦', '♣'];
  const deck = [];
  for (const suit of suits) {
    for (const card of ARCHIVE_CARDS) {
      deck.push({ ...card, suit, id: `${card.rank}-${suit}-${Math.random().toString(36).slice(2, 7)}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function computeHandScore(hand) {
  let total = 0;
  let aces = 0;
  for (const card of hand) {
    total += card.value;
    if (card.rank === 'A') aces += 1;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

// ───────────────────────── ROULETTE EUROPÉENNE (37 cases) ─────────────────────────
// Ordre réel des cases sur la roue.
export const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18,
  29, 7, 28, 12, 35, 3, 26,
];
const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

/** 'zero' (Singularité 2046) | 'red' (ambre) | 'black' (nuit) */
export const pocketColor = (n) => (n === 0 ? 'zero' : RED_NUMBERS.has(n) ? 'red' : 'black');

/** Chaque salle du musée occupe 6 numéros consécutifs : 1-6 Santé, 7-12 Énergie… 31-36 Insolite. */
export const hallOfNumber = (n) => (n === 0 ? null : MUSEUM_HALLS[Math.floor((n - 1) / 6)]);

// Clés de mise : n:17 · hall:sante · dz:1..3 · col:1..3 · rb:red|black · eo:even|odd · mp:low|high
// Valeur = multiple restitué (mise comprise) : plein 35:1 → x36, salle (6 numéros) 5:1 → x6, douzaine/colonne 2:1 → x3, chances simples 1:1 → x2.
export function betMultiple(key) {
  const [type] = key.split(':');
  return { n: 36, hall: 6, dz: 3, col: 3, rb: 2, eo: 2, mp: 2 }[type] || 0;
}

export function betMatches(key, n) {
  const [type, val] = key.split(':');
  if (type === 'n') return Number(val) === n;
  if (n === 0) return false; // le zéro ne fait gagner que le plein
  switch (type) {
    case 'hall': return hallOfNumber(n)?.id === val;
    case 'dz': return Math.ceil(n / 12) === Number(val);
    case 'col': return (n % 3 === 0 ? 3 : n % 3) === Number(val);
    case 'rb': return (val === 'red') === (pocketColor(n) === 'red');
    case 'eo': return (val === 'even') === (n % 2 === 0);
    case 'mp': return (val === 'low') === (n <= 18);
    default: return false;
  }
}

export function betLabel(key, lang = 'fr') {
  const [type, val] = key.split(':');
  const hall = MUSEUM_HALLS.find((h) => h.id === val);
  switch (type) {
    case 'n': return val === '0' ? ct(lang, 'rl.lbl.n0') : ct(lang, 'rl.lbl.n', { n: val });
    case 'hall': return ct(lang, 'rl.lbl.hall', { hall: hall ? hallLabel(hall, lang) : val });
    case 'dz': return ct(lang, 'rl.lbl.dz', { k: val });
    case 'col': return ct(lang, 'rl.lbl.col', { k: val });
    case 'rb': case 'eo': case 'mp': return ct(lang, `rl.lbl.${val}`);
    default: return key;
  }
}

export const sumBets = (bets) => Object.values(bets).reduce((a, b) => a + b, 0);

/** Règle un tirage : renvoie ce qui est restitué au joueur (mises gagnantes comprises). */
export function settleRoulette(bets, n) {
  let returned = 0;
  const winning = [];
  for (const [key, amount] of Object.entries(bets)) {
    if (betMatches(key, n)) {
      returned += amount * betMultiple(key);
      winning.push(key);
    }
  }
  return { returned, staked: sumBets(bets), winning };
}

// ───────────────────────── MACHINE À SOUS ─────────────────────────
export const SLOT_SYMBOLS = [
  ...MUSEUM_HALLS.map((h) => ({ id: h.id, icon: h.icon, accent: h.accent, hall: h })),
  { id: 'singularite', icon: null, accent: '--c-memory', hall: null },
];

export const randomSlotSymbol = () => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];

/** mids = symboles de la ligne de gain. 2 identiques x2 · 3 salles x5 · 3 Singularités x10. */
export function evaluateSlots(mids) {
  const [a, b, c] = mids.map((m) => m.id);
  if (a === b && b === c) return { multiplier: a === 'singularite' ? 10 : 5, matchedId: a };
  if (a === b || a === c) return { multiplier: 2, matchedId: a };
  if (b === c) return { multiplier: 2, matchedId: b };
  return { multiplier: 0, matchedId: null };
}

// ───────────────────────── BLACKJACK ─────────────────────────
/**
 * Stratégie de base (table « Dealer's up card » : H = tirer, S = rester, DD = doubler).
 * Renvoie 'hit' | 'stand' | 'double'. Si doubler n'est pas possible (plus de 2 cartes ou solde
 * insuffisant), DD devient « tirer », sauf As-7 qui devient « rester », comme sur les tables de casino.
 * Les paires (SP = séparer) ne sont pas jouables ici : on applique la ligne du total équivalent.
 */
export function basicStrategy(hand, dealerUpCard, canDouble = false) {
  const total = computeHandScore(hand);
  if (total >= 21) return 'stand';
  const d = dealerUpCard ? (dealerUpCard.rank === 'A' ? 11 : dealerUpCard.value) : 10; // 2…10, As = 11
  const hard = hand.reduce((sum, c) => sum + (c.rank === 'A' ? 1 : c.value), 0);
  const soft = hand.some((c) => c.rank === 'A') && hard + 10 === total; // un As compté 11
  const dd = (fallback) => (canDouble ? 'double' : fallback);

  if (soft) {
    const other = total - 11; // A-2 → 2 … A-9 → 9
    if (other >= 8) return 'stand'; // A-8, A-9
    if (other === 7) { // A-7
      if (d >= 3 && d <= 6) return dd('stand');
      return d === 2 || d === 7 || d === 8 ? 'stand' : 'hit';
    }
    if (other >= 2 && d >= 4 && d <= 6) return dd('hit'); // A-2 à A-6
    return 'hit';
  }

  if (total <= 8) return 'hit';
  if (total === 9) return d >= 3 && d <= 6 ? dd('hit') : 'hit';
  if (total === 10) return d <= 9 ? dd('hit') : 'hit';
  if (total === 11) return dd('hit');
  if (total === 12) return d >= 4 && d <= 6 ? 'stand' : 'hit';
  if (total <= 16) return d <= 6 ? 'stand' : 'hit';
  return 'stand';
}

/** Conseil (stratégie de base) + risque exact de dépasser 21 avec la prochaine carte du sabot. */
export function analyzeBlackjackOdds(playerHand, dealerUpCard, remainingDeck, canDouble = false) {
  const score = computeHandScore(playerHand);
  if (score >= 21 || remainingDeck.length === 0) {
    return { bustProb: score > 21 ? 100 : 0, code: 'stand' };
  }
  let bustCount = 0;
  for (const card of remainingDeck) {
    if (computeHandScore([...playerHand, card]) > 21) bustCount += 1;
  }
  const bustProb = Math.round((bustCount / remainingDeck.length) * 100);
  return { bustProb, code: basicStrategy(playerHand, dealerUpCard, canDouble) };
}

/** IA croupière : tire jusqu'à 17, tente parfois 18 si le joueur enchaîne les victoires. */
export function getDealerAIDecision(dealerHand, playerScore, streak) {
  const score = computeHandScore(dealerHand);
  const threshold = streak >= 2 && playerScore >= 18 ? 18 : 17;
  return score < threshold;
}

// ───────────────────────── IA CROUPIÈRE ─────────────────────────
export async function fetchAICroupierInsight({ game, outcome, hall, streak, lang = 'fr' }) {
  const targetHall = MUSEUM_HALLS.find((h) => h.id === hall) || MUSEUM_HALLS[0];
  const name = hallLabel(targetHall, lang);

  // Appel à l'API IA du projet (/api/ai), avec repli local si hors ligne ou sans clé.
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt:
          lang === 'en'
            ? `You are the AI dealer of the Museum of Memories of the Future (2006-2046). Game: ${game}, result: ${outcome}, room: ${name}, streak: ${streak}. Reply in English with one short, stylish sentence (max 22 words) about a future archive to explore. No emojis.`
            : `Tu es l'IA croupière du Musée des Souvenirs du Futur (2006-2046). Jeu : ${game}, résultat : ${outcome}, salle : ${name}, série : ${streak}. Réponds en français avec une phrase courte et stylée (22 mots max) sur une archive du futur à explorer. Pas d'emoji.`,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data.reply || data.text || data.message;
      if (text) return text;
    }
  } catch {
    // Repli local ci-dessous
  }

  const key = ['win', 'lose', 'jackpot'].includes(outcome) ? outcome : 'win';
  return ct(lang, `ai.${key}`, { hall: name, era: targetHall.era });
}

// ───────────────────────── AUDIO (Web Audio, un seul contexte partagé) ─────────────────────────
let sharedCtx = null;

function tone(ctx, { type = 'sine', from, to, at = 0, dur = 0.1, vol = 0.08 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const t = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  sharedCtx = sharedCtx || new AudioCtx();
  if (sharedCtx.state === 'suspended') sharedCtx.resume();
  return sharedCtx;
}

// Bruit blanc réutilisable (cartes, bille, rouleaux)
let noiseBuf = null;
function noiseBuffer(ctx) {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

/** Souffle filtré : frottement de carte, claquement de bille, cliquetis. */
function noise(ctx, { at = 0, dur = 0.08, vol = 0.12, freq = 3000, q = 0.8, filter = 'bandpass' }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  const t = ctx.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(ctx.destination);
  src.start(t, Math.random());
  src.stop(t + dur + 0.02);
}

/**
 * Sons continus (bille qui roule, rouleaux qui défilent). Renvoie une fonction stop().
 * 'wheel' : roulement grave de la bille dans la cuvette, qui ralentit.
 * 'reels' : ronronnement mécanique des rouleaux.
 */
export function startCasinoLoop(type, muted = false, durationMs = 5000) {
  const noop = () => {};
  if (muted) return noop;
  try {
    const ctx = getCtx();
    if (!ctx) return noop;
    const now = ctx.currentTime;
    const dur = durationMs / 1000;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    const extra = [];

    if (type === 'wheel') {
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(900, now);
      f.frequency.exponentialRampToValueAtTime(260, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.07, now + 0.3);
      g.gain.setValueAtTime(0.07, now + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    } else {
      f.type = 'lowpass';
      f.frequency.value = 700;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 0.15);
      // moteur : bourdonnement en dents de scie
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 58;
      og.gain.value = 0.025;
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      extra.push({ osc, og });
    }
    src.start(now);
    src.stop(now + dur + 0.1);

    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        src.stop(t + 0.15);
        extra.forEach(({ osc, og }) => {
          og.gain.setValueAtTime(og.gain.value, t);
          og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          osc.stop(t + 0.15);
        });
      } catch { /* déjà arrêté */ }
    };
  } catch {
    return noop;
  }
}

export function playCasinoSound(type, muted = false) {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;

    if (type === 'deal') {
      // carte qui glisse sur le feutre
      noise(ctx, { dur: 0.12, vol: 0.16, freq: 2600, q: 0.6, filter: 'highpass' });
      noise(ctx, { at: 0.07, dur: 0.05, vol: 0.08, freq: 1200, q: 1.5 });
      return;
    }
    if (type === 'flip') {
      noise(ctx, { dur: 0.05, vol: 0.14, freq: 3500, q: 1 });
      tone(ctx, { type: 'triangle', from: 700, to: 300, at: 0.03, dur: 0.05, vol: 0.05 });
      return;
    }
    if (type === 'shuffle') {
      // battage : rafale de petites cartes qui claquent
      for (let i = 0; i < 18; i++) noise(ctx, { at: i * 0.035 + Math.random() * 0.01, dur: 0.03, vol: 0.09, freq: 2200 + Math.random() * 1800, q: 1.2 });
      noise(ctx, { at: 0.68, dur: 0.1, vol: 0.12, freq: 900, q: 0.8 });
      return;
    }
    if (type === 'ballDrop') {
      // la bille rebondit dans les cases puis se cale
      [0, 0.16, 0.28, 0.36].forEach((at, i) => {
        tone(ctx, { type: 'square', from: 2400 - i * 300, to: 1400, at, dur: 0.03, vol: 0.05 - i * 0.008 });
        noise(ctx, { at, dur: 0.025, vol: 0.08, freq: 5000, q: 2 });
      });
      return;
    }
    if (type === 'lever') {
      // cliquet du levier
      for (let i = 0; i < 6; i++) tone(ctx, { type: 'square', from: 300 - i * 20, to: 180, at: i * 0.04, dur: 0.025, vol: 0.05 });
      noise(ctx, { at: 0.26, dur: 0.08, vol: 0.1, freq: 600, q: 1 });
      return;
    }
    if (type === 'reelStop') {
      tone(ctx, { type: 'sine', from: 180, to: 60, dur: 0.12, vol: 0.18 });
      noise(ctx, { dur: 0.04, vol: 0.1, freq: 1800, q: 1.5 });
      return;
    }
    if (type === 'coins') {
      // pluie de jetons (bonus)
      for (let i = 0; i < 8; i++) tone(ctx, { type: 'triangle', from: 1800 + Math.random() * 900, to: 2600, at: i * 0.06, dur: 0.06, vol: 0.06 });
      return;
    }
    if (type === 'correct') {
      tone(ctx, { type: 'triangle', from: 660, at: 0, dur: 0.12, vol: 0.09 });
      tone(ctx, { type: 'triangle', from: 990, at: 0.1, dur: 0.18, vol: 0.09 });
      return;
    }
    if (type === 'wrong' || type === 'lose') {
      tone(ctx, { type: 'sawtooth', from: 260, to: 140, dur: 0.28, vol: 0.05 });
      return;
    }

    if (type === 'chip') {
      tone(ctx, { type: 'triangle', from: 1200, to: 1800, dur: 0.06, vol: 0.08 });
      tone(ctx, { type: 'triangle', from: 1500, to: 2100, at: 0.05, dur: 0.05, vol: 0.05 });
    } else if (type === 'card') {
      tone(ctx, { type: 'sine', from: 420, to: 180, dur: 0.09, vol: 0.09 });
    } else if (type === 'spin') {
      tone(ctx, { type: 'sawtooth', from: 220, to: 520, dur: 0.2, vol: 0.05 });
    } else if (type === 'tick') {
      tone(ctx, { type: 'square', from: 900, to: 500, dur: 0.04, vol: 0.03 });
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(ctx, { type: 'triangle', from: f, at: i * 0.09, dur: 0.18, vol: 0.09 })
      );
    }
  } catch {
    // Autoplay audio bloqué par le navigateur : on ignore
  }
}
